import { randomBytes } from "crypto";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export function makeShareCode(length = 8) {
  return Array.from(
    randomBytes(length),
    (b) => ALPHABET[b % ALPHABET.length],
  ).join("");
}
