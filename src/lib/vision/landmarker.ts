/**
 * Lazy MediaPipe FaceLandmarker loader. The library, WASM and model are only fetched after the
 * user starts a tool, and are served from our own domain (/wasm, /models).
 */
import type { FaceLandmarker, FaceLandmarkerOptions, FaceLandmarkerResult } from '@mediapipe/tasks-vision';

export const WASM_BASE = '/wasm';
export const MODEL_PATH = '/models/face_landmarker.task';

let loading: Promise<FaceLandmarker> | null = null;
let mode: 'VIDEO' | 'IMAGE' = 'VIDEO';

export function loadLandmarker(): Promise<FaceLandmarker> {
  if (!loading) {
    loading = (async () => {
      const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
      const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
      const options = (delegate: 'GPU' | 'CPU'): FaceLandmarkerOptions => ({
        baseOptions: { modelAssetPath: MODEL_PATH, delegate },
        runningMode: 'VIDEO',
        numFaces: 2,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      mode = 'VIDEO';
      try {
        return await FaceLandmarker.createFromOptions(fileset, options('GPU'));
      } catch {
        return await FaceLandmarker.createFromOptions(fileset, options('CPU'));
      }
    })();
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}

/** Runs detection on a still image (photo upload). Restores VIDEO mode afterwards. */
export async function detectStill(
  lm: FaceLandmarker,
  img: HTMLImageElement | HTMLCanvasElement | ImageBitmap,
): Promise<FaceLandmarkerResult> {
  if (mode !== 'IMAGE') {
    await lm.setOptions({ runningMode: 'IMAGE' });
    mode = 'IMAGE';
  }
  const result = lm.detect(img);
  await lm.setOptions({ runningMode: 'VIDEO' });
  mode = 'VIDEO';
  return result;
}

export async function ensureVideoMode(lm: FaceLandmarker): Promise<void> {
  if (mode !== 'VIDEO') {
    await lm.setOptions({ runningMode: 'VIDEO' });
    mode = 'VIDEO';
  }
}
