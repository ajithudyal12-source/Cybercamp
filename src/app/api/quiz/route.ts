import { NextResponse } from "next/server";
import { getPublicQuizQuestions } from "@/lib/data/quiz-bank";

export async function GET() {
  return NextResponse.json({
    success: true,
    questions: getPublicQuizQuestions(),
  });
}
