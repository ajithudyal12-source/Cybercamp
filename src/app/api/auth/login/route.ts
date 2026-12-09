import { NextResponse } from "next/server";
import { z } from "zod";
import {
  authenticateLocalUser,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth/local-auth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid login credentials.",
        },
        { status: 400 }
      );
    }

    const auth = await authenticateLocalUser(parsed.data);
    if (!auth.user) {
      return NextResponse.json(
        { success: false, error: auth.error ?? "Invalid credentials." },
        { status: 401 }
      );
    }

    const token = signSessionToken(auth.user);
    const response = NextResponse.json({
      success: true,
      user: auth.user,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("[/api/auth/login] error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
