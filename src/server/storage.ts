import { createClient } from "@supabase/supabase-js";

// Created lazily so `next build` doesn't need the env vars (CI has none).
function client() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: { persistSession: false },
    },
  );
}

const bucket = () => process.env.SUPABASE_BUCKET ?? "photos";

export async function uploadFile(key: string, data: Buffer) {
  const { error } = await client()
    .storage.from(bucket())
    .upload(key, data, { contentType: "image/jpeg", upsert: false });
  if (error) throw error;
}

export async function signedUrls(keys: string[], expiresIn = 3600) {
  if (keys.length === 0) return [];
  const { data, error } = await client()
    .storage.from(bucket())
    .createSignedUrls(keys, expiresIn);
  if (error) throw error;
  const byPath = new Map(data.map((d) => [d.path, d.signedUrl]));
  return keys.map((k) => byPath.get(k) ?? "");
}

// Short-lived link that downloads the clean original as a file
export async function signedDownloadUrl(
  key: string,
  filename: string,
  expiresIn = 300,
) {
  const { data, error } = await client()
    .storage.from(bucket())
    .createSignedUrl(key, expiresIn, { download: filename });
  if (error) throw error;
  return data.signedUrl;
}

// Deletes files from the bucket (used when a photo or event is deleted)
export async function removeFiles(keys: string[]) {
  const list = keys.filter(Boolean);
  for (let i = 0; i < list.length; i += 100) {
    const { error } = await client()
      .storage.from(bucket())
      .remove(list.slice(i, i + 100));
    if (error) throw error;
  }
}
