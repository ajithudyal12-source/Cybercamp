import { NextResponse } from "next/server";
import { z } from "zod";
import {
  registerLocalUser,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth/local-auth";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.").max(100),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid registration input.",
        },
        { status: 400 }
      );
    }

    const created = await registerLocalUser(parsed.data);
    if (!created.user) {
      return NextResponse.json(
        { success: false, error: created.error ?? "Registration failed." },
        { status: 409 }
      );
    }

    const token = signSessionToken(created.user);
    const response = NextResponse.json({
      success: true,
      user: created.user,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("[/api/auth/register] error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to register right now." },
      { status: 500 }
    );
  }
}
