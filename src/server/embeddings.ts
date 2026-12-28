const MAX_FACES = 50;

export function isEmbeddingList(data: unknown): data is number[][] {
  return (
    Array.isArray(data) &&
    data.length <= MAX_FACES &&
    data.every(
      (d) =>
        Array.isArray(d) &&
        d.length === 128 &&
        d.every((n) => typeof n === "number" && Number.isFinite(n)),
    )
  );
}

export function parseEmbeddings(
  raw: FormDataEntryValue | null,
): number[][] | null {
  if (typeof raw !== "string") return null;
  try {
    const data: unknown = JSON.parse(raw);
    return isEmbeddingList(data) ? data : null;
  } catch {
    return null;
  }
}
