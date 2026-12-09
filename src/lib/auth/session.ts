import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  type SessionUser,
  verifySessionToken,
} from "@/lib/auth/local-auth";

export async function getCurrentLocalSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}
