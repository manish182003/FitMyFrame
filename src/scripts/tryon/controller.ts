/**
 * Try-on controller: camera or photo → landmarks → smoothed pose → frame placement → canvas.
 * Everything runs in this tab. Camera frames and photos are never uploaded or stored; a
 * snapshot is a local blob URL that disappears when the page closes.
 */
import { t } from '../../i18n';
import type { UiKey } from '../../i18n/en';
import { CameraError, mapCameraError, startCamera, stopCamera } from '../../lib/vision/camera';
import { detectStill, ensureVideoMode, loadLandmarker } from '../../lib/vision/landmarker';
import { ScanSession, type FrameInfo } from '../../lib/vision/session';
import { toPixels, type Point } from '../../lib/measure/geometry';
import { recommendFrameSize, type Range } from '../../lib/measure/frameSize';
import { SHAPE_ADVICE, FRAME_STYLE_LABELS } from '../../data/shapeAdvice';
import type { FaceShape } from '../../lib/measure/faceShape';
import { loadFitProfile } from '../../lib/storage/fitProfile';
import { track } from '../../lib/analytics';
import {
  facePoseFromLandmarks,
  faceWidthMm,
  fitHint,
  placeFrame,
  irisImpliedPdMm,
  scaleFromPose,
  type FacePose,
} from '../../lib/tryon/placement';
import { OneEuroVector } from '../../lib/tryon/oneEuro';
import {
  STYLE_DEFS,
  TRYON_COLORS,
  TRYON_STYLES,
  buildFrame,
  colorById,
  isStyleId,
  type TryOnStyleId,
} from '../../lib/tryon/styles';
import {
  tryOnForCatalogFrame,
  type CatalogFrameLike,
  type CatalogTryOn,
  type TryOnAsset,
} from '../../lib/tryon/assets';
import { drawScene, type SceneFrame } from '../../lib/tryon/render';
import '../affiliateClicks';

type Selection = 'product' | TryOnStyleId;
type SizeKey = 'S' | 'M' | 'L' | 'mine';
interface Choice {
  sel: Selection;
  color: string;
  size: SizeKey;
}
interface CatalogItem extends CatalogFrameLike {
  store: string;
  storeName: string;
  go: string;
  sample: boolean;
}

type Source =
  | { kind: 'none' }
  | { kind: 'live'; video: HTMLVideoElement }
  | { kind: 'still'; image: ImageBitmap; mirror: boolean; px: Point[] | null };

const MIN_FPS = 12;
const LOST_AFTER = 6;

export function initTryOn(root: HTMLElement): void {
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const stage = $('[data-stage]')!;
  const video = $<HTMLVideoElement>('[data-video]')!;
  const views = {
    main: $<HTMLCanvasElement>('[data-view="main"]')!,
    a: $<HTMLCanvasElement>('[data-view="a"]')!,
    b: $<HTMLCanvasElement>('[data-view="b"]')!,
  };
  const compareWrap = $('[data-compare-wrap]')!;
  const idle = $('[data-idle]')!;
  const loading = $('[data-loading]')!;
  const stageMsg = $('[data-stage-msg]')!;
  const status = $('[data-status]')!;
  const hintEl = $('[data-fit-hint]')!;
  const strip = $('[data-strip]')!;
  const suits = $<HTMLInputElement>('[data-suits]')!;
  const faceSel = $<HTMLSelectElement>('[data-face]')!;
  const params = new URLSearchParams(location.search);
  const profile = loadFitProfile();
  const catalog = JSON.parse($('[data-tryon-catalog]')?.textContent ?? '[]') as CatalogItem[];

  // ---- Catalog frame from ?frame= ----
  const productItem = catalog.find((f) => f.id === params.get('frame')) ?? null;
  const product: CatalogTryOn | null = productItem ? tryOnForCatalogFrame(productItem) : null;
  let productImage: HTMLImageElement | null = null;
  if (product && productItem) {
    if (product.asset.kind === 'image') {
      productImage = new Image();
      productImage.src = product.asset.image;
    }
    const box = $('[data-tryon-product]')!;
    const style = STYLE_DEFS[product.style].label.toLowerCase();
    const link = document.createElement('a');
    link.href = productItem.go;
    link.rel = 'sponsored nofollow noopener';
    link.target = '_blank';
    link.dataset.affiliateLink = '';
    link.dataset.store = productItem.store;
    link.dataset.frameId = productItem.id;
    link.dataset.from = 'try-on';
    link.className =
      'inline-flex h-9 items-center rounded-pill bg-primary px-4 text-sm font-medium text-on-primary hover:opacity-90';
    link.innerHTML = `${productItem.sample ? 'Visit' : 'View at'} ${escapeHtml(productItem.storeName)}<span class="sr-only"> (opens in a new tab)</span>`;
    box.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-3"><div><p class="font-medium text-ink">${escapeHtml(productItem.name)}${productItem.sample ? ' <span class="ml-1 rounded-sm bg-warning-soft px-1.5 py-0.5 text-xs text-warning">Sample listing</span>' : ''}</p><p class="text-mute"><span class="font-mono">${productItem.lens_width}-${productItem.bridge}</span> · ${Math.round(product.totalWidthMm)} mm wide · ${escapeHtml(productItem.storeName)}</p><p class="mt-1 text-body">${
      product.exact
        ? 'Shown with the store’s own front-view image.'
        : `No try-on image for this frame yet, so you’re seeing a similar style – our ${escapeHtml(style)} drawing at the same size.`
    }</p></div></div>`;
    box.firstElementChild?.appendChild(link);
    box.hidden = false;
    $('[data-strip-item="product"]')!.hidden = false;
    const disclosure = root.parentElement?.querySelector<HTMLElement>('[data-tryon-disclosure]');
    if (disclosure) disclosure.hidden = false;
  }

  // ---- Initial choice ----
  const urlStyle = params.get('style');
  let current: Choice = {
    sel: product ? 'product' : isStyleId(urlStyle) ? urlStyle : 'rectangle',
    color: params.get('color') ?? '',
    size: 'M',
  };
  if (!TRYON_COLORS.some((c) => c.id === current.color))
    current.color = STYLE_DEFS[current.sel === 'product' ? product!.style : current.sel].defaultColor;
  let compareA: Choice | null = null;

  const shapeParam = params.get('shape');
  const initialShape = (shapeParam && shapeParam in SHAPE_ADVICE ? shapeParam : profile?.faceShape?.top) as
    FaceShape | undefined;
  if (initialShape) faceSel.value = initialShape;
  if (shapeParam && shapeParam in SHAPE_ADVICE) suits.checked = true;

  const mineInput = root.querySelector<HTMLInputElement>('input[name="tryon-size"][value="mine"]')!;
  const rec = profile?.frame ?? null;
  if (rec) {
    mineInput.disabled = false;
    $('[data-size-note]')!.textContent =
      `My size: lens ${rec.lens.target}, bridge ${rec.bridge.target} (from your Fit Profile).`;
  }

  // ---- Geometry for a choice ----
  const sizeFor = (style: TryOnStyleId, size: SizeKey) => {
    const d = STYLE_DEFS[style];
    if (size === 'mine' && rec) return { lens: rec.lens.target, bridge: rec.bridge.target };
    if (size === 'S') return { lens: d.lens - 3, bridge: d.bridge - 1 };
    if (size === 'L') return { lens: d.lens + 3, bridge: d.bridge + 1 };
    return { lens: d.lens, bridge: d.bridge };
  };
  const assetFor = (c: Choice): { asset: TryOnAsset; label: string; total: number; numbers: string } => {
    if (c.sel === 'product' && product && productItem) {
      return {
        asset: product.asset,
        label: product.exact ? productItem.name : `${productItem.name} (similar style)`,
        total: product.totalWidthMm,
        numbers: `${productItem.lens_width}-${productItem.bridge}`,
      };
    }
    const style = c.sel === 'product' ? 'rectangle' : c.sel;
    const g = buildFrame(style, sizeFor(style, c.size));
    return {
      asset: { kind: 'drawn', geometry: g },
      label: STYLE_DEFS[style].label,
      total: g.totalWidthMm,
      numbers: `${g.lensWidthMm}-${g.bridgeMm}`,
    };
  };
  let sceneCache = new Map<string, { frame: SceneFrame; label: string; total: number; numbers: string }>();
  const sceneFor = (c: Choice) => {
    const key = `${c.sel}|${c.color}|${c.size}`;
    let s = sceneCache.get(key);
    if (!s) {
      const a = assetFor(c);
      s = { frame: { asset: a.asset, color: colorById(c.color), image: productImage }, ...a };
      if (sceneCache.size > 60) sceneCache = new Map();
      sceneCache.set(key, s);
    }
    return s;
  };

  // ---- Source + pose ----
  let source: Source = { kind: 'none' };
  let stream: MediaStream | null = null;
  let session: ScanSession | null = null;
  let pose: FacePose | null = null;
  let lostFrames = 0;
  const EXTREME_YAW = 0.75; // ~43°
  const EXTREME_PITCH = 0.55; // ~32°
  const smoother = new OneEuroVector(15, { minCutoff: 1.4, beta: 0.04 });
  const widths: number[] = [];
  let frameTimes: number[] = [];
  let slowChecks = 0;
  let startedAt = 0;

  const smooth = (p: FacePose, now: number): FacePose => {
    const v = smoother.filter(
      [
        p.mid.x,
        p.mid.y,
        p.axes.x.x,
        p.axes.x.y,
        p.axes.y.x,
        p.axes.y.y,
        p.axes.f.x,
        p.axes.f.y,
        p.ipdPx,
        p.irisPx,
        p.earLeft.x,
        p.earLeft.y,
        p.earRight.x,
        p.earRight.y,
        p.faceWidthPx,
      ],
      now,
    );
    return {
      ...p,
      mid: { x: v[0]!, y: v[1]! },
      axes: { x: { x: v[2]!, y: v[3]! }, y: { x: v[4]!, y: v[5]! }, f: { x: v[6]!, y: v[7]! } },
      ipdPx: v[8]!,
      irisPx: v[9]!,
      earLeft: { x: v[10]!, y: v[11]! },
      earRight: { x: v[12]!, y: v[13]! },
      faceWidthPx: v[14]!,
    };
  };

  // Without a saved PD, the iris gives a PD estimate. It is noisy frame to frame (and with
  // glasses on), so we keep the median of recent frames taken while facing the camera.
  const irisPds: number[] = [];
  const noteIrisPd = (p: FacePose) => {
    if (Math.abs(p.yaw) > 0.2 || Math.abs(p.pitch) > 0.3) return;
    irisPds.push(irisImpliedPdMm(p));
    if (irisPds.length > 90) irisPds.shift();
  };
  const irisPd = (): number | undefined => {
    if (irisPds.length < 5) return undefined;
    const sorted = [...irisPds].sort((x, y) => x - y);
    return sorted[Math.floor(sorted.length / 2)];
  };

  const scaleOpts = () => (profile?.pd?.pd ? { pdMm: profile.pd.pd } : { irisPdMm: irisPd() });

  // ---- Rendering ----
  const render = () => {
    let img: CanvasImageSource;
    let w: number;
    let h: number;
    let mirror: boolean;
    if (source.kind === 'live') {
      img = video;
      w = video.videoWidth;
      h = video.videoHeight;
      mirror = true;
    } else if (source.kind === 'still') {
      img = source.image;
      w = source.image.width;
      h = source.image.height;
      mirror = source.mirror;
    } else return;
    if (!w || !h) return;
    const scale = pose ? scaleFromPose(pose, scaleOpts()) : null;
    const draw = (canvas: HTMLCanvasElement, c: Choice) => {
      const s = sceneFor(c);
      const placement = pose && scale ? placeFrame(placeable(s.frame.asset), pose, scale.pxPerMm) : null;
      drawScene(canvas, img, w, h, { mirror, placement, frame: s.frame });
    };
    if (compareA) {
      draw(views.a, compareA);
      draw(views.b, current);
    } else draw(views.main, current);
    if (pose && scale) {
      widths.push(faceWidthMm(pose, scale));
      if (widths.length > 30) widths.shift();
    }
  };

  // ---- UI state ----
  let lastHint = '';
  let lastHintAt = 0;
  const updateInfo = (force = false) => {
    const s = sceneFor(current);
    $('[data-current-name]')!.textContent = s.label;
    $('[data-current-size]')!.textContent = `${s.numbers} · ${Math.round(s.total)} mm wide`;
    const label = $('[data-stage-label-text]');
    if (label) label.textContent = s.label;
    if (compareA) {
      $('[data-compare-label="a"]')!.textContent = `A: ${sceneFor(compareA).label}`;
      $('[data-compare-label="b"]')!.textContent = `B: ${s.label}`;
    }
    // Fit hint against the Fit Profile, else an estimate from this view.
    let ideal: Pick<Range, 'min' | 'max'> | null = rec?.total ?? null;
    let estimated = false;
    if (!ideal && widths.length >= 8) {
      const sorted = [...widths].sort((a, b) => a - b);
      const fw = sorted[Math.floor(sorted.length / 2)]!;
      if (fw > 100 && fw < 175) {
        ideal = recommendFrameSize({ faceWidthMm: fw }).total;
        estimated = true;
      }
    }
    const hint = fitHint(s.total, ideal);
    const text = hint.text
      ? `${hint.text}${estimated ? ' Estimated from this view – a fit scan is more accurate.' : ''}`
      : 'Take the free fit scan to see how each frame’s width compares with your ideal size.';
    const now = performance.now();
    if (text !== lastHint && (force || now - lastHintAt > 2000)) {
      hintEl.textContent = text;
      hintEl.dataset.hintStatus = hint.status;
      lastHint = text;
      lastHintAt = now;
    }
  };

  const setControlsEnabled = (on: boolean) => {
    root
      .querySelectorAll<HTMLButtonElement>('[data-action="compare"],[data-action="snapshot"]')
      .forEach((b) => {
        b.disabled = !on;
      });
    for (const sel of ['[data-action="prev"]', '[data-action="next"]', '[data-stage-label]'])
      $(sel)!.hidden = !on;
  };

  const showMsg = (text: string | null) => {
    stageMsg.hidden = !text;
    stageMsg.textContent = text ?? '';
  };

  const syncInputs = () => {
    const sel = root.querySelector<HTMLInputElement>(`input[name="tryon-frame"][value="${current.sel}"]`);
    if (sel) sel.checked = true;
    const col = root.querySelector<HTMLInputElement>(`input[name="tryon-color"][value="${current.color}"]`);
    if (col) col.checked = true;
    const sz = root.querySelector<HTMLInputElement>(`input[name="tryon-size"][value="${current.size}"]`);
    if (sz) sz.checked = true;
    // Color and size don't apply to a real product image.
    const fixed = current.sel === 'product';
    root
      .querySelectorAll<HTMLInputElement>('input[name="tryon-color"]')
      .forEach((i) => (i.disabled = fixed && !!product?.exact));
    root.querySelectorAll<HTMLInputElement>('input[name="tryon-size"]').forEach((i) => {
      i.disabled = fixed || (i.value === 'mine' && !rec);
    });
  };

  let changeTimer = 0;
  const changed = () => {
    syncInputs();
    updateInfo(true);
    if (source.kind === 'still') render();
    clearTimeout(changeTimer);
    changeTimer = window.setTimeout(
      () =>
        track('tryon_frame_changed', {
          style: current.sel === 'product' ? product?.style : current.sel,
          color: current.color,
          size: current.size,
          source: current.sel === 'product' ? (product?.exact ? 'product' : 'similar') : 'drawn',
          compare: !!compareA,
        }),
      1200,
    );
  };

  // ---- Frame strip, filter and stepping ----
  const visibleItems = () =>
    [...strip.querySelectorAll<HTMLElement>('[data-strip-item]')].filter((el) => !el.hidden);
  const applyFilter = () => {
    const shape = faceSel.value as FaceShape;
    const best = SHAPE_ADVICE[shape]?.best ?? [];
    for (const s of TRYON_STYLES) {
      const el = strip.querySelector<HTMLElement>(`[data-strip-item="${s}"]`)!;
      el.hidden = suits.checked && !best.includes(STYLE_DEFS[s].catalogShape);
    }
    if (suits.checked) {
      status.textContent = `Showing ${best.length ? best.map((b) => FRAME_STYLE_LABELS[b].toLowerCase()).join(', ') : 'all'} styles for a ${shape} face.`;
      if (
        current.sel !== 'product' &&
        strip.querySelector<HTMLElement>(`[data-strip-item="${current.sel}"]`)?.hidden
      ) {
        const first = visibleItems().find((el) => el.dataset.stripItem !== 'product');
        if (first) {
          current = { ...current, sel: first.dataset.stripItem as TryOnStyleId };
          changed();
        }
      }
    }
  };
  suits.addEventListener('change', applyFilter);
  faceSel.addEventListener('change', () => {
    suits.checked = true;
    applyFilter();
  });
  applyFilter();

  const step = (dir: 1 | -1) => {
    const items = visibleItems().map((el) => el.dataset.stripItem as Selection);
    if (!items.length) return;
    const i = items.indexOf(current.sel);
    const next = items[(i + dir + items.length) % items.length]!;
    current = {
      ...current,
      sel: next,
      color: next === 'product' ? current.color : keepColor(next, current.color),
    };
    changed();
    strip
      .querySelector(`[data-strip-item="${next}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  /** Gold/silver on plastic styles and "clear" on metal styles look odd – use the style default. */
  const keepColor = (style: TryOnStyleId, color: string) => {
    const acetate = STYLE_DEFS[style].kind === 'acetate';
    if (acetate && colorById(color).metal) return STYLE_DEFS[style].defaultColor;
    if (!acetate && color === 'crystal') return STYLE_DEFS[style].defaultColor;
    return color;
  };

  root.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'tryon-frame') {
      const sel = el.value as Selection;
      current = { ...current, sel, color: sel === 'product' ? current.color : keepColor(sel, current.color) };
      changed();
    } else if (el.name === 'tryon-color') {
      current = { ...current, color: el.value };
      changed();
    } else if (el.name === 'tryon-size') {
      current = { ...current, size: el.value as SizeKey };
      changed();
    }
  });
  $('[data-action="prev"]')!.addEventListener('click', () => step(-1));
  $('[data-action="next"]')!.addEventListener('click', () => step(1));
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  });
  let downX = 0;
  let downY = 0;
  let downId = -1;
  stage.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
    downId = e.pointerId;
  });
  stage.addEventListener('pointerup', (e) => {
    if (e.pointerId !== downId || source.kind === 'none') return;
    const dx = e.clientX - downX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - downY) * 1.5) step(dx < 0 ? 1 : -1);
  });

  // ---- Compare ----
  const compareBtn = $<HTMLButtonElement>('[data-action="compare"]')!;
  compareBtn.addEventListener('click', () => {
    if (compareA) {
      compareA = null;
      compareWrap.hidden = true;
      views.main.hidden = false;
      compareBtn.setAttribute('aria-pressed', 'false');
      compareBtn.textContent = 'Compare 2 frames';
      status.textContent = 'Compare off.';
    } else {
      compareA = { ...current };
      compareWrap.hidden = false;
      views.main.hidden = true;
      compareBtn.setAttribute('aria-pressed', 'true');
      compareBtn.textContent = 'Stop comparing';
      step(1);
      status.textContent = `Comparing. A is ${sceneFor(compareA).label}; pick another frame for B.`;
    }
    updateInfo(true);
    if (source.kind === 'still') render();
  });

  // ---- Snapshot (local only) ----
  let snapshotUrl: string | null = null;
  const snapBox = $('[data-snapshot]')!;
  const discard = () => {
    if (snapshotUrl) URL.revokeObjectURL(snapshotUrl);
    snapshotUrl = null;
    snapBox.hidden = true;
    $<HTMLImageElement>('[data-snapshot-img]')!.removeAttribute('src');
    $('[data-snapshot-download]')?.remove();
  };
  const downloadLink = () => {
    const tpl = $<HTMLTemplateElement>('[data-snapshot-download-tpl]')!;
    const a = tpl.content.firstElementChild!.cloneNode(true) as HTMLAnchorElement;
    tpl.after(a);
    return a;
  };
  $('[data-action="discard"]')!.addEventListener('click', () => {
    discard();
    status.textContent = 'Snapshot deleted.';
  });
  $('[data-action="snapshot"]')!.addEventListener('click', () => {
    let out: HTMLCanvasElement = views.main;
    if (compareA) {
      out = document.createElement('canvas');
      const h = views.a.height;
      const w = Math.round(h * 0.75); // portrait crop of each side
      out.width = w * 2 + 8;
      out.height = h;
      const ctx = out.getContext('2d')!;
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, out.width, h);
      for (const [i, c] of [views.a, views.b].entries()) {
        const sx = Math.max(0, (c.width - w) / 2);
        ctx.drawImage(c, sx, 0, Math.min(w, c.width), h, i * (w + 8), 0, Math.min(w, c.width), h);
      }
    }
    out.toBlob(
      (blob) => {
        if (!blob) return;
        discard();
        snapshotUrl = URL.createObjectURL(blob);
        $<HTMLImageElement>('[data-snapshot-img]')!.src = snapshotUrl;
        const a = downloadLink();
        a.href = snapshotUrl;
        a.download = `fitmyframes-try-on-${current.sel}.jpg`;
        snapBox.hidden = false;
        status.textContent = 'Snapshot ready. It stays on this device – download it or delete it.';
        track('tryon_snapshot', { compare: !!compareA, source: source.kind });
      },
      'image/jpeg',
      0.9,
    );
  });

  // ---- Camera ----
  const setLoading = (text: string | null) => {
    loading.hidden = text === null;
    const p = $('[data-loading-text]');
    if (p && text) p.textContent = text;
  };

  const showViews = () => {
    idle.hidden = true;
    views.main.hidden = !!compareA;
    compareWrap.hidden = !compareA;
    setControlsEnabled(true);
  };

  const releaseCamera = () => {
    session?.stop();
    session = null;
    stopCamera(stream);
    stream = null;
    video.srcObject = null;
    $('[data-action="stop"]')!.hidden = true;
  };

  const toStill = async (reason: string) => {
    if (source.kind !== 'live') return;
    let image: ImageBitmap;
    try {
      image = await createImageBitmap(video);
    } catch {
      releaseCamera();
      return;
    }
    const px = lastRawPx;
    releaseCamera();
    source = { kind: 'still', image, mirror: true, px };
    pose = px ? facePoseFromLandmarks(px) : null;
    $('[data-restart]')!.hidden = false;
    status.textContent = reason;
    render();
  };

  let lastRawPx: Point[] | null = null;
  const onFrame = (info: FrameInfo | null, guidance: UiKey) => {
    const now = performance.now();
    frameTimes.push(now);
    while (frameTimes.length && now - frameTimes[0]! > 3000) frameTimes.shift();
    if (info) {
      lastRawPx = info.px;
      lostFrames = 0;
      const raw = facePoseFromLandmarks(info.px);
      noteIrisPd(raw);
      const smoothed = smooth(raw, now);
      // Beyond these angles the eyes are hidden or too foreshortened to place frames well.
      const extreme = Math.abs(raw.yaw) > EXTREME_YAW || Math.abs(raw.pitch) > EXTREME_PITCH;
      pose = extreme ? null : smoothed;
      showMsg(extreme ? t(Math.abs(raw.pitch) > EXTREME_PITCH ? 'guide.nod' : 'guide.turn') : null);
    } else if (++lostFrames > LOST_AFTER) {
      pose = null;
      smoother.reset();
      showMsg(t(guidance === 'guide.multi' || guidance === 'guide.dark' ? guidance : 'guide.noFace'));
    }
    render();
    updateInfo();
    // Fall back to a still photo when the device can't keep up.
    if (now - startedAt > 4000 && frameTimes.length > 1) {
      const fps = (frameTimes.length - 1) / ((now - frameTimes[0]!) / 1000);
      if (fps < MIN_FPS) {
        if (++slowChecks > 45)
          void toStill(
            'Live try-on was running slowly on this device, so we switched to photo mode using a still from your camera (kept on this device only). Tap “Use live camera” to try again.',
          );
      } else slowChecks = 0;
    }
  };

  const fail = (err: unknown) => {
    releaseCamera();
    setLoading(null);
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
    if (source.kind === 'none') idle.hidden = false;
    showMsg(t(key));
    status.textContent = t(key);
  };

  const start = async () => {
    releaseCamera();
    showMsg(null);
    idle.hidden = true;
    setLoading(t('cam.loading'));
    track('tryon_started', { source: 'camera', from: product ? 'frame' : 'direct' });
    try {
      const [lm, s] = await Promise.all([
        loadLandmarker().catch(() => {
          throw new Error('model');
        }),
        (async () => {
          setLoading(t('cam.starting'));
          return startCamera(video);
        })(),
      ]);
      stream = s;
      await ensureVideoMode(lm);
      if (source.kind === 'still') source.image.close();
      source = { kind: 'live', video };
      pose = null;
      smoother.reset();
      frameTimes = [];
      slowChecks = 0;
      startedAt = performance.now();
      session = new ScanSession({ video, landmarker: lm, onFrame });
      session.start();
      setLoading(null);
      showViews();
      $('[data-action="stop"]')!.hidden = false;
      $('[data-restart]')!.hidden = true;
      status.textContent = 'Camera on. Use the arrows, swipe, or the list below to change frames.';
      updateInfo(true);
    } catch (e) {
      fail(e);
    }
  };

  const handlePhoto = async (file: File) => {
    releaseCamera();
    showMsg(null);
    idle.hidden = true;
    setLoading(t('cam.loading'));
    track('tryon_started', { source: 'photo', from: product ? 'frame' : 'direct' });
    try {
      const lm = await loadLandmarker().catch(() => {
        throw new Error('model');
      });
      const image = await createImageBitmap(file);
      const result = await detectStill(lm, image);
      const faces = result.faceLandmarks ?? [];
      setLoading(null);
      if (source.kind === 'still') source.image.close();
      const px = faces.length === 1 ? toPixels(faces[0]!, image.width, image.height) : null;
      source = { kind: 'still', image, mirror: false, px };
      pose = px ? facePoseFromLandmarks(px) : null;
      widths.length = 0;
      showViews();
      $('[data-restart]')!.hidden = false;
      if (!px)
        showMsg(
          faces.length > 1
            ? 'That photo has more than one face. Please use a photo of just you.'
            : 'We couldn’t find a face in that photo. Use a clear, front-facing photo with your whole face visible.',
        );
      else status.textContent = 'Photo loaded. It stays in this browser tab and is never uploaded.';
      render();
      updateInfo(true);
    } catch (e) {
      fail(e);
    }
  };

  root
    .querySelectorAll('[data-action="start"]')
    .forEach((b) => b.addEventListener('click', () => void start()));
  $('[data-action="stop"]')!.addEventListener(
    'click',
    () => void toStill('Camera stopped. You can keep trying frames on this still image.'),
  );
  root.querySelectorAll<HTMLInputElement>('[data-upload]').forEach((input) =>
    input.addEventListener('change', () => {
      const f = input.files?.[0];
      input.value = '';
      if (f) void handlePhoto(f);
    }),
  );

  // Pause the loop (not the camera permission) while the tab is hidden.
  document.addEventListener('visibilitychange', () => {
    if (source.kind !== 'live' || !session) return;
    if (document.hidden) {
      session.stop();
      video.pause();
    } else {
      void video.play().catch(() => {});
      frameTimes = [];
      slowChecks = 0;
      startedAt = performance.now();
      session.start();
    }
  });
  addEventListener('pagehide', () => {
    releaseCamera();
    discard();
  });

  syncInputs();
  updateInfo(true);
}

function placeable(asset: TryOnAsset) {
  return asset.kind === 'drawn' ? asset.geometry : asset;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
