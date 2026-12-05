/**
 * Drives a CameraView: panels, camera lifecycle, live coaching, frame collection and the
 * photo fallback. Tools pass `needs` and receive the collected samples in `onComplete`.
 * Frames are processed in memory and dropped; nothing leaves the browser.
 */
import { t } from '../i18n';
import type { UiKey } from '../i18n/en';
import { CameraError, mapCameraError, startCamera, stopCamera } from '../lib/vision/camera';
import { detectStill, ensureVideoMode, loadLandmarker } from '../lib/vision/landmarker';
import { ScanSession, type FrameInfo } from '../lib/vision/session';
import { FACE_OVAL, LM, toPixels, type Point } from '../lib/measure/geometry';
import { measureFace, type FaceMeasurements } from '../lib/measure/faceShape';
import { samplePdFrame, type PdPixelSample } from '../lib/measure/pd';
import { track } from '../lib/analytics';

export type Step = 'prepare' | 'scan' | 'results';

export interface ScanOutcome {
  source: 'camera' | 'photo';
  pdSamples: PdPixelSample[];
  faces: FaceMeasurements[];
  lastPx: Point[];
  width: number;
  height: number;
}

export interface SamplingApi {
  latest: () => FrameInfo | null;
  video: HTMLVideoElement;
  setGuidance: (text: string) => void;
}

export interface ControllerOptions {
  tool: string;
  targetFrames?: number;
  /** Runs after the camera is live and before frames are collected (e.g. card calibration). */
  beforeSampling?: (api: SamplingApi) => Promise<void>;
  onComplete: (outcome: ScanOutcome) => void | Promise<void>;
  /** Called when the tool should reset its results UI. */
  onReset?: () => void;
}

const MIN_FRAMES = 10;
const TIMEOUT_MS = 30_000;

export class ScanController {
  private video: HTMLVideoElement;
  private overlay: HTMLCanvasElement;
  private stream: MediaStream | null = null;
  private session: ScanSession | null = null;
  private latest: FrameInfo | null = null;
  private collecting = false;
  private pdSamples: PdPixelSample[] = [];
  private faces: FaceMeasurements[] = [];
  private startedAt = 0;
  private lastGuidance = '';
  private lastAnnounce = 0;
  private done = false;
  private target: number;
  private root: HTMLElement;
  private opts: ControllerOptions;

  constructor(root: HTMLElement, opts: ControllerOptions) {
    this.root = root;
    this.opts = opts;
    this.video = root.querySelector<HTMLVideoElement>('[data-video]')!;
    this.overlay = root.querySelector<HTMLCanvasElement>('[data-overlay]')!;
    this.target = opts.targetFrames ?? 24;
    root
      .querySelectorAll('[data-action="start"],[data-action="retry"]')
      .forEach((b) => b.addEventListener('click', () => void this.start()));
    root.querySelector('[data-action="cancel"]')?.addEventListener('click', () => this.reset());
    root.querySelector('[data-action="restart"]')?.addEventListener('click', () => {
      this.reset();
      void this.start();
    });
    root.querySelectorAll<HTMLInputElement>('[data-upload]').forEach((input) =>
      input.addEventListener('change', () => {
        const f = input.files?.[0];
        input.value = '';
        if (f) void this.handlePhoto(f);
      }),
    );
    addEventListener('pagehide', () => this.release());
  }

  private q<T extends Element>(sel: string): T | null {
    return this.root.querySelector<T>(sel);
  }

  setStep(step: Step): void {
    const order: Step[] = ['prepare', 'scan', 'results'];
    this.root.querySelectorAll<HTMLElement>('[data-step]').forEach((li) => {
      const s = li.dataset.step as Step;
      if (s === step) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.toggleAttribute('data-done', order.indexOf(s) < order.indexOf(step));
    });
  }

  showPanel(name: 'prepare' | 'scan' | 'results' | 'error'): void {
    this.root
      .querySelectorAll<HTMLElement>('[data-panel]')
      .forEach((p) => (p.hidden = p.dataset.panel !== name));
    if (name !== 'error') this.setStep(name);
    if (name === 'results') {
      const r = this.q<HTMLElement>('[data-panel="results"]');
      r?.focus({ preventScroll: true });
      r?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }

  private setLoading(text: string | null): void {
    const box = this.q<HTMLElement>('[data-loading]');
    if (!box) return;
    box.hidden = text === null;
    const p = this.q<HTMLElement>('[data-loading-text]');
    if (p && text) p.textContent = text;
  }

  setGuidance(text: string, good = false): void {
    const el = this.q<HTMLElement>('[data-guidance]');
    if (!el) return;
    // Visual text updates immediately; screen readers get at most one change per 1.5 s.
    const now = performance.now();
    if (text !== this.lastGuidance && (now - this.lastAnnounce > 1500 || good)) {
      el.textContent = text;
      this.lastGuidance = text;
      this.lastAnnounce = now;
    }
    this.q<HTMLElement>('[data-ring]')?.toggleAttribute('data-good', good);
  }

  private setProgress(n: number): void {
    const pct = Math.min(100, Math.round((n / this.target) * 100));
    const bar = this.q<HTMLElement>('[data-progress-bar]');
    if (bar) bar.style.width = `${pct}%`;
    this.q<HTMLElement>('[data-progress]')?.setAttribute('aria-valuenow', String(pct));
    const txt = this.q<HTMLElement>('[data-progress-text]');
    if (txt)
      txt.textContent = this.collecting ? `${Math.min(n, this.target)} of ${this.target} good frames` : '';
  }

  fail(err: unknown): void {
    this.release();
    const e = err instanceof CameraError ? err : mapCameraError(err);
    const key: UiKey =
      (err as Error)?.message === 'model'
        ? 'cam.modelError'
        : e.code === 'denied'
          ? 'cam.denied'
          : e.code === 'notfound'
            ? 'cam.notfound'
            : e.code === 'inuse'
              ? 'cam.inuse'
              : e.code === 'insecure'
                ? 'cam.insecure'
                : e.code === 'unsupported'
                  ? 'cam.unsupported'
                  : 'cam.error';
    this.failWith(t(key));
  }

  failWith(message: string): void {
    this.release();
    const p = this.q<HTMLElement>('[data-error-text]');
    if (p) p.textContent = message;
    this.showPanel('error');
  }

  async start(): Promise<void> {
    this.reset(false);
    this.showPanel('scan');
    this.setLoading(t('cam.loading'));
    this.setGuidance('');
    track('scan_started', { tool: this.opts.tool, source: 'camera' });
    let landmarker;
    try {
      // Ask for the camera and load the model in parallel.
      const [lm, stream] = await Promise.all([
        loadLandmarker().catch(() => {
          throw new Error('model');
        }),
        (async () => {
          this.setLoading(t('cam.starting'));
          return startCamera(this.video);
        })(),
      ]);
      landmarker = lm;
      this.stream = stream;
      await ensureVideoMode(lm);
    } catch (e) {
      this.fail(e);
      return;
    }
    this.setLoading(null);
    this.overlay.width = this.video.videoWidth;
    this.overlay.height = this.video.videoHeight;
    this.session = new ScanSession({
      video: this.video,
      landmarker,
      onFrame: (info, guidance) => this.onFrame(info, guidance),
    });
    this.session.start();

    if (this.opts.beforeSampling) {
      try {
        await this.opts.beforeSampling({
          latest: () => this.latest,
          video: this.video,
          setGuidance: (s) => this.setGuidance(s),
        });
      } catch (e) {
        if ((e as Error)?.message === 'cancelled') return;
        this.failWith(String((e as Error)?.message ?? e));
        return;
      }
      if (!this.stream) return; // cancelled meanwhile
    }
    this.collecting = true;
    this.startedAt = performance.now();
    this.setProgress(0);
  }

  private onFrame(info: FrameInfo | null, guidance: UiKey): void {
    this.latest = info;
    this.drawOverlay(info);
    this.setGuidance(t(guidance), info?.good ?? false);
    if (!this.collecting || this.done) return;
    if (info?.good) {
      const s = samplePdFrame(info.px, info.width);
      if (s) this.pdSamples.push(s);
      this.faces.push(measureFace(info.px));
      this.setProgress(this.faces.length);
    }
    const n = this.faces.length;
    const timedOut = performance.now() - this.startedAt > TIMEOUT_MS;
    if (n >= this.target || (timedOut && n >= MIN_FRAMES)) void this.finish('camera');
    else if (timedOut) {
      this.failWith(
        'We couldn’t get enough steady, front-facing frames. Try brighter, even light, hold the camera at eye level, and keep your head still.',
      );
    }
  }

  private drawOverlay(info: FrameInfo | null): void {
    const ctx = this.overlay.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, this.overlay.width, this.overlay.height);
    if (!info) return;
    const { px } = info;
    ctx.lineWidth = Math.max(1.5, info.width / 640);
    ctx.strokeStyle = info.good ? 'rgba(52, 211, 153, 0.9)' : 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    FACE_OVAL.forEach((i, k) => {
      const p = px[i]!;
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.stroke();
    for (const [c, ring] of [
      [LM.rightIrisCenter, LM.rightIris],
      [LM.leftIrisCenter, LM.leftIris],
    ] as const) {
      const ctr = px[c]!;
      const a = px[ring[0]]!;
      const r = Math.hypot(a.x - ctr.x, a.y - ctr.y);
      ctx.beginPath();
      ctx.arc(ctr.x, ctr.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private async finish(
    source: 'camera' | 'photo',
    photo?: { px: Point[]; width: number; height: number },
  ): Promise<void> {
    if (this.done) return;
    this.done = true;
    this.collecting = false;
    const last =
      photo ??
      (this.latest ? { px: this.latest.px, width: this.latest.width, height: this.latest.height } : null);
    const outcome: ScanOutcome = {
      source,
      pdSamples: this.pdSamples,
      faces: this.faces,
      lastPx: last?.px ?? [],
      width: last?.width ?? 0,
      height: last?.height ?? 0,
    };
    this.release();
    try {
      await this.opts.onComplete(outcome);
      this.showPanel('results');
    } catch (e) {
      this.failWith(String((e as Error)?.message ?? e));
    }
  }

  async handlePhoto(file: File): Promise<void> {
    this.reset(false);
    this.showPanel('scan');
    this.setLoading(t('cam.loading'));
    track('scan_started', { tool: this.opts.tool, source: 'photo' });
    try {
      const lm = await loadLandmarker().catch(() => {
        throw new Error('model');
      });
      const bitmap = await createImageBitmap(file);
      const result = await detectStill(lm, bitmap);
      const faces = result.faceLandmarks ?? [];
      if (faces.length === 0)
        return this.failWith(
          'We couldn’t find a face in that photo. Use a clear, front-facing photo with your whole face visible and no glasses.',
        );
      if (faces.length > 1)
        return this.failWith('That photo has more than one face. Please use a photo of just you.');
      const px = toPixels(faces[0]!, bitmap.width, bitmap.height);
      bitmap.close();
      this.faces = [measureFace(px)];
      const s = samplePdFrame(px, bitmap.width);
      this.pdSamples = s ? [s] : [];
      await this.finish('photo', { px, width: bitmap.width, height: bitmap.height });
    } catch (e) {
      this.fail(e);
    }
  }

  /** Stops camera + loop. */
  release(): void {
    this.session?.stop();
    this.session = null;
    stopCamera(this.stream);
    this.stream = null;
    if (this.video) this.video.srcObject = null;
  }

  reset(showPrepare = true): void {
    this.release();
    this.collecting = false;
    this.done = false;
    this.pdSamples = [];
    this.faces = [];
    this.latest = null;
    this.setProgress(0);
    this.opts.onReset?.();
    if (showPrepare) this.showPanel('prepare');
  }
}
