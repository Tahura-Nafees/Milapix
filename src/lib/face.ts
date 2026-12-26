type FaceApi = typeof import("@vladmandic/face-api");

let loading: Promise<FaceApi> | null = null;

// Loads the library and models once, then reuses them.
export function loadFaceApi(): Promise<FaceApi> {
  if (!loading) {
    loading = (async () => {
      // Imported lazily so it never runs on the server
      const faceapi = await import("@vladmandic/face-api");
      await (faceapi.tf as unknown as { ready(): Promise<void> }).ready();
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri("/models"),
        faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
        faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
      ]);
      return faceapi;
    })().catch((err) => {
      loading = null; // allow a retry
      throw err;
    });
  }
  return loading;
}

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

// Returns one 128-number embedding per face found ([] if none).
export async function describeFaces(
  input: Blob | HTMLCanvasElement,
): Promise<number[][]> {
  const faceapi = await loadFaceApi();
  const image =
    input instanceof HTMLCanvasElement ? input : await loadImage(input);

  const results = await faceapi
    .detectAllFaces(
      image,
      new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }),
    )
    .withFaceLandmarks()
    .withFaceDescriptors();

  return results.map((r) =>
    Array.from(r.descriptor, (v) => Math.round(v * 10000) / 10000),
  );
}
