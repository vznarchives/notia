import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
export const MAX_STUDY_TICKET_LENGTH=160_000;
/** Opaque, authenticated, owner-bound tickets keep solutions and grading authority on the server. */
export function sealStudyTicket(userId: string, payload: unknown, secret: string, now = Date.now()) {
  const iv = randomBytes(12), key = createHash("sha256").update(`notia-ai-study:${secret}`).digest();
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(JSON.stringify({userId, expires: now + 86400000, payload})), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}
export function openStudyTicket(userId: string, token: string, secret: string, now = Date.now()): unknown {
  try {
    if (!secret || token.length > MAX_STUDY_TICKET_LENGTH) throw new Error();
    const bytes = Buffer.from(token, "base64url"), key = createHash("sha256").update(`notia-ai-study:${secret}`).digest();
    const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0,12));
    decipher.setAuthTag(bytes.subarray(12,28));
    const value = JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString());
    if (value.userId !== userId || value.expires <= now) throw new Error();
    return value.payload;
  } catch { throw new Error("This question has expired or is invalid. Start a new question."); }
}
