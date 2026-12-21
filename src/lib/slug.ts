import { randomBytes } from "crypto";

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

export function slugWithSuffix(title: string) {
  const base = slugify(title) || "goal";
  return `${base}-${randomBytes(2).toString("hex")}`;
}
