import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  analyzeSuspiciousText,
  analyzeSuspiciousUrl,
} from "@/services/engine/text-analyzer";
import { analyzeApplicationProfile } from "@/services/engine/app-analyzer";
import { EVAL_DATASET } from "./dataset";

describe("CyberCamp 105-Sample Detection Benchmark", () => {
  it("achieves >= 95% precision, recall, and accuracy across text, URL, and app profiles", async () => {
    let tp = 0;
    let fp = 0;
    let tn = 0;
    let fn = 0;
    const startMs = performance.now();

    for (const sample of EVAL_DATASET) {
      let res;
      if (sample.type === "app") {
        res = await analyzeApplicationProfile(sample.input, {
          skipExternalIntel: true,
        });
      } else if (sample.type === "url") {
        res = await analyzeSuspiciousUrl(sample.input, {
          skipExternalIntel: true,
        });
      } else {
        res = await analyzeSuspiciousText(sample.input, {
          skipExternalIntel: true,
        });
      }

      const threshold = sample.type === "url" ? 30 : 35;
      const predictedMalicious = res.risk_score >= threshold;

      if (sample.expectedMalicious && predictedMalicious) tp += 1;
      else if (!sample.expectedMalicious && predictedMalicious) {
        fp += 1;
        console.warn(`[FP] ${sample.id} score=${res.risk_score}`);
      } else if (!sample.expectedMalicious && !predictedMalicious) tn += 1;
      else {
        fn += 1;
        console.warn(`[FN] ${sample.id} score=${res.risk_score}`);
      }

      if (sample.expectedCategory && sample.expectedMalicious) {
        assert.equal(
          res.threat_category,
          sample.expectedCategory,
          `Sample ${sample.id} category mismatch`
        );
      }
    }

    const elapsedMs = performance.now() - startMs;
    const total = tp + fp + tn + fn;
    const accuracy = (tp + tn) / total;
    const precision = tp / Math.max(1, tp + fp);
    const recall = tp / Math.max(1, tp + fn);
    const f1 = (2 * precision * recall) / Math.max(1e-9, precision + recall);
    const fpr = fp / Math.max(1, fp + tn);
    const fnr = fn / Math.max(1, fn + tp);

    console.info(
      `[CyberCamp Eval] Samples=${total} TP=${tp} FP=${fp} TN=${tn} FN=${fn} Accuracy=${(
        accuracy * 100
      ).toFixed(1)}% Precision=${(precision * 100).toFixed(1)}% Recall=${(
        recall * 100
      ).toFixed(1)}% F1=${(f1 * 100).toFixed(1)}% FPR=${(fpr * 100).toFixed(
        1
      )}% FNR=${(fnr * 100).toFixed(1)}% AvgMs=${(elapsedMs / total).toFixed(
        2
      )}ms`
    );

    assert.ok(total >= 100, `Expected >= 100 samples, got ${total}`);
    assert.ok(precision >= 0.95, `Precision too low: ${precision}`);
    assert.ok(recall >= 0.95, `Recall too low: ${recall}`);
    assert.ok(accuracy >= 0.95, `Accuracy too low: ${accuracy}`);
  });
});
