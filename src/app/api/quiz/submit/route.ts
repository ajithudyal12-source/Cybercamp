import { NextResponse } from "next/server";
import { quizSubmitSchema } from "@/lib/validation/stage3-schemas";
import { gradeQuizSubmission } from "@/lib/data/quiz-bank";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = quizSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Invalid quiz submission.",
        },
        { status: 400 }
      );
    }

    const result = gradeQuizSubmission(parsed.data);
    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("[/api/quiz/submit] error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to grade quiz submission." },
      { status: 500 }
    );
  }
}
