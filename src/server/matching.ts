export const DEFAULT_THRESHOLD = 0.6;

export function euclidean(a: number[], b: number[]) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

// A photo can contain several faces; use the closest one.
export function bestDistance(selfie: number[], faces: number[][]) {
  let best = Infinity;
  for (const face of faces) best = Math.min(best, euclidean(selfie, face));
  return best;
}
