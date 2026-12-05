/**
 * Live scan loop: runs the landmarker on each new video frame, checks pose/lighting/distance,
 * and hands accepted frames to the caller. Frames are analysed in memory and discarded.
 */
import type { FaceLandmarker, FaceLandmarkerResult } from '@mediapipe/tasks-vision';
import type { UiKey } from '../../i18n/en';
import { LM, dist, toPixels, type Point } from '../measure/geometry';
import { checkPose, poseFromLandmarks, poseFromMatrix, type HeadPose } from '../measure/pose';
import { estimateDistanceMm } from '../measure/convergence';
import { DEFAULT_IRIS_MM, irisDiameterPx } from '../measure/pd';

export interface FrameInfo {
  px: Point[];
  width: number;
  height: number;
  pose: HeadPose;
  guidance: UiKey;
  good: boolean;
  distanceMm: number;
  irisAsymmetry: number;
}

export interface SessionOptions {
  video: HTMLVideoElement;
  landmarker: FaceLandmarker;
  onFrame: (info: FrameInfo | null, guidance: UiKey) => void;
  /** Acceptable camera distance window (mm) */
  distance?: { min: number; max: number };
}

const blend = (r: FaceLandmarkerResult, name: string): number =>
  r.faceBlendshapes?.[0]?.categories.find((c) => c.categoryName === name)?.score ?? 0;

export class ScanSession {
  private raf = 0;
  private lastTime = -1;
  private running = false;
  private lumaCanvas: HTMLCanvasElement | null = null;
  private luma = 128;
  private frameNo = 0;

  constructor(private opts: SessionOptions) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    const tick = () => {
      if (!this.running) return;
      this.step();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private measureLuma(): number {
    const v = this.opts.video;
    if (!this.lumaCanvas) {
      this.lumaCanvas = document.createElement('canvas');
      this.lumaCanvas.width = 32;
      this.lumaCanvas.height = 24;
    }
    const ctx = this.lumaCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 128;
    // Centre crop (where the face should be).
    const sw = v.videoWidth * 0.5;
    const sh = v.videoHeight * 0.6;
    ctx.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, 32, 24);
    const d = ctx.getImageData(0, 0, 32, 24).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
    return sum / (d.length / 4);
  }

  private step(): void {
    const { video, landmarker, onFrame } = this.opts;
    if (video.readyState < 2 || video.currentTime === this.lastTime) return;
    this.lastTime = video.currentTime;
    this.frameNo++;
    if (this.frameNo % 10 === 1) this.luma = this.measureLuma();

    let result: FaceLandmarkerResult;
    try {
      result = landmarker.detectForVideo(video, performance.now());
    } catch {
      return;
    }
    const faces = result.faceLandmarks ?? [];
    if (faces.length === 0) return onFrame(null, this.luma < 45 ? 'guide.dark' : 'guide.noFace');
    if (faces.length > 1) return onFrame(null, 'guide.multi');

    const W = video.videoWidth;
    const H = video.videoHeight;
    const px = toPixels(faces[0]!, W, H);
    const matrix = result.facialTransformationMatrixes?.[0]?.data;
    const pose = matrix && matrix.length === 16 ? poseFromMatrix(matrix) : poseFromLandmarks(px);
    const rD = irisDiameterPx(px, LM.rightIris);
    const lD = irisDiameterPx(px, LM.leftIris);
    const irisPx = (rD + lD) / 2;
    const irisAsymmetry = Math.abs(rD - lD) / irisPx;
    const distanceMm = estimateDistanceMm(DEFAULT_IRIS_MM, irisPx, W);
    const centre = px[LM.noseBridge]!;
    const offX = Math.abs(centre.x / W - 0.5);
    const offY = Math.abs(centre.y / H - 0.45);
    const faceW = dist(px[LM.cheekR]!, px[LM.cheekL]!);
    const win = this.opts.distance ?? { min: 280, max: 650 };
    const blinking = Math.max(blend(result, 'eyeBlinkLeft'), blend(result, 'eyeBlinkRight')) > 0.45;

    let guidance: UiKey = 'guide.good';
    if (this.luma < 45) guidance = 'guide.dark';
    else if (this.luma > 225) guidance = 'guide.bright';
    else if (distanceMm > win.max || faceW < W * 0.18) guidance = 'guide.far';
    else if (distanceMm < win.min || faceW > W * 0.75) guidance = 'guide.close';
    else if (offX > 0.17 || offY > 0.22) guidance = 'guide.center';
    else {
      const pc = checkPose(pose);
      if (!pc.ok)
        guidance = pc.issue === 'turn' ? 'guide.turn' : pc.issue === 'tilt' ? 'guide.tilt' : 'guide.nod';
      else if (blinking || irisAsymmetry > 0.12) guidance = 'guide.blink';
    }
    onFrame(
      { px, width: W, height: H, pose, guidance, good: guidance === 'guide.good', distanceMm, irisAsymmetry },
      guidance,
    );
  }
}
