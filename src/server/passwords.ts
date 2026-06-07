import { pbkdf2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const pbkdf2Async = promisify(pbkdf2);
const ITERATIONS = 120000;
const KEY_LENGTH = 32;
const DIGEST = "sha256";

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await pbkdf2Async(password, salt, ITERATIONS, KEY_LENGTH, DIGEST);

  return `${ITERATIONS}:${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [iterationsRaw, salt, hash] = storedHash.split(":");
  const iterations = Number(iterationsRaw);

  if (!iterations || !salt || !hash) {
    return false;
  }

  const actual = Buffer.from(hash, "hex");
  const derivedKey = await pbkdf2Async(password, salt, iterations, actual.length, DIGEST);

  return actual.length === derivedKey.length && timingSafeEqual(actual, derivedKey);
}
