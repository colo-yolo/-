import { randomBytes } from "node:crypto";

export interface SessionRecord {
  token: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

export function createSession(userId: string, now = new Date()): SessionRecord {
  const expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 14);

  return {
    token: randomBytes(32).toString("hex"),
    userId,
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString()
  };
}

export function isSessionActive(session: SessionRecord, now = new Date()): boolean {
  return new Date(session.expiresAt).getTime() > now.getTime();
}
