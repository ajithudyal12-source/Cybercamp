import {
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "crypto";
import { promises as fs } from "fs";
import path from "path";

export const SESSION_COOKIE_NAME = "cybercamp_session";

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  password_hash: string;
  created_at: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

const LOCAL_DATA_DIR = path.join(process.cwd(), ".cybercamp-local");
const USERS_FILE = path.join(LOCAL_DATA_DIR, "users.json");

function getAuthSecret(): string {
  return (
    process.env.CYBERCAMP_AUTH_SECRET?.trim() ||
    "cybercamp_fallback_ephemeral_dev_secret_change_in_prod"
  );
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  const derived = scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hexHash, "hex");
  if (derived.length !== storedBuf.length) return false;
  return timingSafeEqual(derived, storedBuf);
}

export function signSessionToken(user: SessionUser): string {
  const payload = {
    ...user,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionUser | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;

  const expectedSig = createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionUser & { exp?: number };
    if (!decoded.id || !decoded.email || (decoded.exp ?? 0) < Date.now()) {
      return null;
    }
    return {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role === "admin" ? "admin" : "user",
    };
  } catch {
    return null;
  }
}

async function readUsers(): Promise<LocalUser[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as LocalUser[];
    }
  } catch {
    // Seed default presentation accounts on first run
  }

  const seeded: LocalUser[] = [
    {
      id: "local-student-1",
      name: "Student Presenter",
      email: "student@cybercamp.local",
      role: "user",
      password_hash: hashPassword("CyberCamp@2026"),
      created_at: new Date().toISOString(),
    },
    {
      id: "local-admin-1",
      name: "CyberCamp Admin",
      email: "admin@cybercamp.local",
      role: "admin",
      password_hash: hashPassword("Admin@2026"),
      created_at: new Date().toISOString(),
    },
  ];
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(seeded, null, 2), "utf8");
  return seeded;
}

async function writeUsers(users: LocalUser[]): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

export async function registerLocalUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ user?: SessionUser; error?: string }> {
  const emailLower = input.email.trim().toLowerCase();
  const users = await readUsers();
  if (users.some((u) => u.email.toLowerCase() === emailLower)) {
    return { error: "An account with this email already exists." };
  }

  const newUser: LocalUser = {
    id: randomUUID(),
    name: input.name.trim(),
    email: emailLower,
    role: "user",
    password_hash: hashPassword(input.password),
    created_at: new Date().toISOString(),
  };

  await writeUsers([...users, newUser]);
  return {
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    },
  };
}

export async function authenticateLocalUser(input: {
  email: string;
  password: string;
}): Promise<{ user?: SessionUser; error?: string }> {
  const emailLower = input.email.trim().toLowerCase();
  const users = await readUsers();
  const found = users.find((u) => u.email.toLowerCase() === emailLower);
  if (!found || !verifyPassword(input.password, found.password_hash)) {
    return { error: "Invalid email or password." };
  }

  return {
    user: {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
    },
  };
}
