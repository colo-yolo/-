import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { hashPassword, verifyPassword } from "./passwords";
import { createSession, isSessionActive, type SessionRecord } from "./sessions";
import { JsonFileStore } from "./storage";

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
}

interface AuthData {
  users: UserRecord[];
  sessions: SessionRecord[];
}

export class AuthStore {
  constructor(private readonly store: JsonFileStore<AuthData>) {}

  static createForDirectory(directory: string): AuthStore {
    return new AuthStore(
      new JsonFileStore<AuthData>(join(directory, "auth.json"), {
        users: [],
        sessions: []
      })
    );
  }

  async register(email: string, password: string): Promise<Omit<UserRecord, "passwordHash">> {
    const normalizedEmail = email.trim().toLowerCase();

    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }

    const passwordHash = await hashPassword(password);
    const now = new Date().toISOString();
    const user: UserRecord = {
      id: randomUUID(),
      email: normalizedEmail,
      passwordHash,
      displayName: normalizedEmail.split("@")[0] ?? "pilot",
      createdAt: now
    };

    await this.store.update((data) => {
      if (data.users.some((existing) => existing.email === normalizedEmail)) {
        throw new Error("Email already registered");
      }

      return {
        ...data,
        users: [...data.users, user]
      };
    });

    const { passwordHash: _passwordHash, ...safeUser } = user;
    void _passwordHash;
    return safeUser;
  }

  async login(email: string, password: string): Promise<SessionRecord> {
    const normalizedEmail = email.trim().toLowerCase();
    const data = await this.store.read();
    const user = data.users.find((candidate) => candidate.email === normalizedEmail);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new Error("Invalid credentials");
    }

    const session = createSession(user.id);
    await this.store.update((current) => ({
      ...current,
      sessions: [
        ...current.sessions.filter((candidate) => isSessionActive(candidate)),
        session
      ]
    }));

    return session;
  }

  async getUserBySession(token: string): Promise<Omit<UserRecord, "passwordHash"> | undefined> {
    const data = await this.store.read();
    const session = data.sessions.find(
      (candidate) => candidate.token === token && isSessionActive(candidate)
    );

    if (!session) {
      return undefined;
    }

    const user = data.users.find((candidate) => candidate.id === session.userId);

    if (!user) {
      return undefined;
    }

    const { passwordHash: _passwordHash, ...safeUser } = user;
    void _passwordHash;
    return safeUser;
  }

  async logout(token: string): Promise<void> {
    await this.store.update((data) => ({
      ...data,
      sessions: data.sessions.filter((session) => session.token !== token)
    }));
  }
}

export const authStore = AuthStore.createForDirectory(
  process.env.HOLO_DATA_DIR ?? join(process.cwd(), ".holo-data")
);
