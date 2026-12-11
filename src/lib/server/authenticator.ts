import { createHmac, timingSafeEqual } from "node:crypto";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function decodeSecret(secret: string) {
  if (!/^[A-Z2-7]{32}$/.test(secret)) return null;
  const bytes: number[] = [];
  let value = 0;
  let bits = 0;
  for (const character of secret) {
    value = (value << 5) | alphabet.indexOf(character);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >> bits) & 255);
    }
  }
  return Buffer.from(bytes);
}

// Return the accepted counter so the caller can reject replay with an atomic database update.
export function authenticatorCounter(secret: string, code: string, now = Date.now()) {
  const key = decodeSecret(secret);
  if (!key || !/^\d{6}$/.test(code)) return null;
  const candidate = Buffer.from(code);
  const current = Math.floor(now / 30_000);
  for (const counter of [current, current - 1, current + 1]) {
    if (counter < 0) continue;
    const input = Buffer.alloc(8);
    input.writeBigUInt64BE(BigInt(counter));
    const digest = createHmac("sha1", key).update(input).digest();
    const offset = digest[digest.length - 1] & 15;
    const value = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
    if (timingSafeEqual(candidate, Buffer.from(String(value).padStart(6, "0")))) return counter;
  }
  return null;
}
