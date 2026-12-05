export type CameraErrorCode = 'denied' | 'notfound' | 'inuse' | 'insecure' | 'unsupported' | 'error';

export class CameraError extends Error {
  constructor(
    public code: CameraErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'CameraError';
  }
}

export function mapCameraError(err: unknown): CameraError {
  if (err instanceof CameraError) return err;
  const name = (err as { name?: string })?.name ?? '';
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError')
    return new CameraError('denied');
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'DevicesNotFoundError')
    return new CameraError('notfound');
  if (name === 'NotReadableError' || name === 'AbortError' || name === 'TrackStartError')
    return new CameraError('inuse');
  return new CameraError('error', String((err as Error)?.message ?? err));
}

/** Opens the front camera into `video`. Frames stay in this tab – nothing is recorded or sent. */
export async function startCamera(video: HTMLVideoElement): Promise<MediaStream> {
  if (typeof window !== 'undefined' && !window.isSecureContext) throw new CameraError('insecure');
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported');
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
    });
  } catch (e) {
    throw mapCameraError(e);
  }
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  try {
    await video.play();
  } catch (e) {
    stopCamera(stream);
    throw mapCameraError(e);
  }
  if (!video.videoWidth) {
    await new Promise<void>((resolve) =>
      video.addEventListener('loadedmetadata', () => resolve(), { once: true }),
    );
  }
  return stream;
}

export function stopCamera(stream: MediaStream | null | undefined): void {
  stream?.getTracks().forEach((t) => t.stop());
}
