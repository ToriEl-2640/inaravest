import "server-only";
import { db } from "@/lib/db";

const MAX_BYTES = 2 * 1024 * 1024;

function sniffMime(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45) return "image/webp";
  return null;
}

// Validates by file signature, not by the client-supplied type or name.
export async function saveImage(file: File, userId: string): Promise<{ url: string } | { error: string }> {
  if (file.size === 0) return { error: "Choose an image file." };
  if (file.size > MAX_BYTES) return { error: "Image must be 2 MB or smaller." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffMime(bytes);
  if (!mime) return { error: "Use a JPG, PNG or WebP image." };
  const img = await db.image.create({ data: { userId, mime, data: bytes } });
  return { url: `/api/images/${img.id}` };
}
