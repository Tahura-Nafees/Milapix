const MAX_FACES = 50;

export function parseEmbeddings(
  raw: FormDataEntryValue | null,
): number[][] | null {
  if (typeof raw !== "string") return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data) || data.length > MAX_FACES) return null;
    const valid = data.every(
      (d) =>
        Array.isArray(d) &&
        d.length === 128 &&
        d.every((n) => typeof n === "number" && Number.isFinite(n)),
    );
    return valid ? (data as number[][]) : null;
  } catch {
    return null;
  }
}
