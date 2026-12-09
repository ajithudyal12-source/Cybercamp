import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getPublicQuizQuestions,
  gradeQuizSubmission,
} from "@/lib/data/quiz-bank";
import { analyzeSuspiciousText } from "@/services/engine/text-analyzer";

describe("Stage 3: Certification Quiz & Grader", () => {
  it("strips correct_index from public quiz questions", () => {
    const publicQs = getPublicQuizQuestions();
    assert.equal(publicQs.length, 8);
    assert.equal("correct_index" in publicQs[0], false);
  });

  it("issues a certificate code when score >= 70%", () => {
    const publicQs = getPublicQuizQuestions();
    // Known correct answers for q1..q8
    const knownAnswers = [1, 1, 2, 1, 2, 0, 1, 2];
    const result = gradeQuizSubmission({
      participant_name: "Ajith Test",
      answers: publicQs.map((q, idx) => ({
        question_id: q.id,
        selected_index: knownAnswers[idx],
      })),
    });

    assert.equal(result.score_percent, 100);
    assert.equal(result.passed, true);
    assert.ok(result.certificate_code?.startsWith("CC-"));
    assert.ok(result.achievements_unlocked.includes("Zero-Click Eagle Eye (100%)"));
  });

  it("withholds certificate when score < 70%", () => {
    const publicQs = getPublicQuizQuestions();
    const result = gradeQuizSubmission({
      participant_name: "Ajith Retry",
      answers: publicQs.map((q) => ({
        question_id: q.id,
        selected_index: 3,
      })),
    });

    assert.equal(result.passed, false);
    assert.equal(result.certificate_code, null);
  });
});

describe("Stage 3: Regional Language & Admin Rule Toggle Support", () => {
  it("supports disabling specific rules via disabledRules", async () => {
    const disabled = new Set(["PHISH_URGENT_DEADLINE"]);
    const res = await analyzeSuspiciousText("Act now within 2 hours!", {
      skipExternalIntel: true,
      disabledRules: disabled,
    });
    assert.equal(
      res.findings.some((f) => f.rule_code === "PHISH_URGENT_DEADLINE"),
      false
    );
  });
});
