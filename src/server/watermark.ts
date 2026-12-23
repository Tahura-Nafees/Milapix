import sharp from "sharp";

// Clean copy: auto-rotated, metadata (including GPS) stripped.
export function makeOriginal(input: Buffer) {
  return sharp(input).rotate().jpeg({ quality: 90 }).toBuffer();
}

export async function makePreview(input: Buffer) {
  const { data, info } = await sharp(input)
    .rotate()
    .resize({ width: 1000, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer({ resolveWithObject: true });

  const svg = `
  <svg width="${info.width}" height="${info.height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="p" width="200" height="140" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
        <path d="M20 70 L20 30 L40 55 L60 30 L60 70" fill="none" stroke="white"
              stroke-opacity="0.45" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#p)"/>
  </svg>`;

  return sharp(data)
    .composite([{ input: Buffer.from(svg) }])
    .jpeg({ quality: 70 })
    .toBuffer();
}
