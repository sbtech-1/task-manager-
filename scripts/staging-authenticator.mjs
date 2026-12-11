import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";

const [employeeId, destination] = process.argv.slice(2);
if (!/^EMP\d{3,12}$/.test(employeeId ?? "") || !destination) {
  throw new Error("Usage: node scripts/staging-authenticator.mjs EMP9001 <existing private secret-map JSON file>");
}
const contents = JSON.parse(readFileSync(destination, "utf8"));
if (!contents || typeof contents !== "object" || Array.isArray(contents)) {
  throw new Error("Expected an existing JSON object containing the staging authenticator configuration.");
}

// A 160-bit seed produces 32 unpadded Base32 characters.
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const bytes = randomBytes(20);
let seed = "";
let pending = 0;
let bitCount = 0;
for (const byte of bytes) {
  pending = (pending << 8) | byte;
  bitCount += 8;
  while (bitCount >= 5) {
    bitCount -= 5;
    seed += alphabet[(pending >> bitCount) & 31];
  }
}

// Redirect stdout only into a secure secret-provisioning workflow.
process.stdout.write(JSON.stringify({ ...contents, [employeeId]: seed }));
