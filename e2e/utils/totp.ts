import crypto from 'node:crypto';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const TOTP_STEP_SECONDS = 30;
const TOTP_DIGITS = 6;

/**
 * Decodes an RFC 4648 Base32 secret (case-insensitive, ignores spaces/hyphens/padding).
 */
export function decodeBase32(encoded: string): Buffer {
  const normalized = encoded
    .toUpperCase()
    .replace(/[\s=-]+/g, '');

  if (!normalized) {
    throw new Error('INVALID_TOTP_SECRET: Base32 secret is empty.');
  }

  let bitBuffer = 0;
  let bitCount = 0;
  const output: number[] = [];

  for (const char of normalized) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) {
      throw new Error(`INVALID_TOTP_SECRET: Illegal Base32 character "${char}".`);
    }

    bitBuffer = (bitBuffer << 5) | idx;
    bitCount += 5;

    if (bitCount >= 8) {
      output.push((bitBuffer >>> (bitCount - 8)) & 0xff);
      bitCount -= 8;
    }
  }

  return Buffer.from(output);
}

/**
 * Computes a standard 6-digit RFC 6238 TOTP token (HMAC-SHA1, 30s window).
 */
export function computeTotp(
  base32Secret: string,
  epochMs: number = Date.now()
): string {
  const key = decodeBase32(base32Secret);
  const counter = BigInt(Math.floor(epochMs / 1000 / TOTP_STEP_SECONDS));

  const counterBuffer = Buffer.alloc(8);
  counterBuffer.writeBigUInt64BE(counter, 0);

  const hmac = crypto
    .createHmac('sha1', key)
    .update(counterBuffer)
    .digest();

  const offset = hmac[hmac.length - 1] & 0x0f;
  const binaryCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = binaryCode % 10 ** TOTP_DIGITS;
  return otp.toString().padStart(TOTP_DIGITS, '0');
}

/**
 * Waits across a 30-second boundary if <= minRemainingSeconds remain,
 * preventing mid-flight token expiration during Vercel preview cold starts.
 */
export async function generateStableTotp(
  base32Secret: string,
  minRemainingSeconds: number = 5
): Promise<string> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const secondsRemaining =
    TOTP_STEP_SECONDS - (nowSeconds % TOTP_STEP_SECONDS);

  if (secondsRemaining <= minRemainingSeconds) {
    await new Promise((resolve) =>
      setTimeout(resolve, (secondsRemaining + 1) * 1000)
    );
  }

  return computeTotp(base32Secret);
}
