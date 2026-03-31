import { NextResponse } from "next/server";
import { exampleMissingPartNumbersIntake } from "@/modules/missing-part-numbers/intake-example";
import { runMissingPartNumbersAi } from "@/modules/missing-part-numbers/run-ai";
import { createModuleRunState } from "@/core/module-runner";
import {
  addMissingPartNumbersRun,
  completeMissingPartNumbersRun,
  failMissingPartNumbersRun,
} from "@/modules/missing-part-numbers/run-store";
import { hasOpenAIKey } from "@/lib/openai";

interface TestResult {
  ok: boolean;
  steps: {
    name: string;
    passed: boolean;
    duration: number;
    error?: string;
  }[];
  totalTime: number;
  message: string;
}

export async function POST(): Promise<Response> {
  const testResult: TestResult = {
    ok: true,
    steps: [],
    totalTime: 0,
    message: "",
  };

  const startTime = Date.now();

  // Step 1: Check OpenAI key
  let step1Start = Date.now();
  const hasKey = hasOpenAIKey();
  testResult.steps.push({
    name: "OpenAI API Key configured",
    passed: hasKey,
    duration: Date.now() - step1Start,
    error: hasKey ? undefined : "OPENAI_API_KEY not set in environment",
  });

  if (!hasKey) {
    testResult.ok = false;
    testResult.message = "FAILED: OpenAI API key not configured";
    testResult.totalTime = Date.now() - startTime;
    return NextResponse.json(testResult, { status: 400 });
  }

  // Step 2: Validate test data
  let step2Start = Date.now();
  const hasTestData = !!exampleMissingPartNumbersIntake.caseId;
  testResult.steps.push({
    name: "Test data available",
    passed: hasTestData,
    duration: Date.now() - step2Start,
    error: hasTestData ? undefined : "Example intake data not available",
  });

  // Step 3: Create module run state
  let step3Start = Date.now();
  const run = createModuleRunState("missing-part-numbers", exampleMissingPartNumbersIntake.caseId);
  const hasRun = !!run.runId;
  testResult.steps.push({
    name: "Module run state created",
    passed: hasRun,
    duration: Date.now() - step3Start,
    error: hasRun ? undefined : "Failed to create run state",
  });

  // Step 4: Add run to store
  let step4Start = Date.now();
  try {
    addMissingPartNumbersRun(run);
    testResult.steps.push({
      name: "Run added to store",
      passed: true,
      duration: Date.now() - step4Start,
    });
  } catch (err) {
    testResult.steps.push({
      name: "Run added to store",
      passed: false,
      duration: Date.now() - step4Start,
      error: err instanceof Error ? err.message : "Unknown error",
    });
    testResult.ok = false;
  }

  // Step 5: Execute AI processing
  let step5Start = Date.now();
  try {
    const result = await runMissingPartNumbersAi(exampleMissingPartNumbersIntake);
    const hasResult = !!result && !!result.summary;

    testResult.steps.push({
      name: "AI processing completed",
      passed: hasResult,
      duration: Date.now() - step5Start,
      error: hasResult ? undefined : "AI returned invalid result",
    });

    if (hasResult && result) {
      // Step 6: Mark run as completed
      let step6Start = Date.now();
      try {
        completeMissingPartNumbersRun(run.runId, result);
        testResult.steps.push({
          name: "Run marked as completed",
          passed: true,
          duration: Date.now() - step6Start,
        });
      } catch (err) {
        testResult.steps.push({
          name: "Run marked as completed",
          passed: false,
          duration: Date.now() - step6Start,
          error: err instanceof Error ? err.message : "Unknown error",
        });
        testResult.ok = false;
      }

      // Step 7: Verify result structure
      let step7Start = Date.now();
      const hasValidStructure =
        !!result.summary &&
        !!result.confidence &&
        typeof result.requiresReview === "boolean" &&
        Array.isArray(result.recommendations) &&
        Array.isArray(result.suggestedParts);

      testResult.steps.push({
        name: "Result structure validated",
        passed: hasValidStructure,
        duration: Date.now() - step7Start,
        error: hasValidStructure ? undefined : "Result missing required fields",
      });

      if (!hasValidStructure) {
        testResult.ok = false;
      }
    } else {
      testResult.ok = false;
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Processing failed";
    testResult.steps.push({
      name: "AI processing completed",
      passed: false,
      duration: Date.now() - step5Start,
      error: errorMsg,
    });

    failMissingPartNumbersRun(run.runId, errorMsg);
    testResult.ok = false;
  }

  testResult.totalTime = Date.now() - startTime;
  testResult.message = testResult.ok
    ? "✓ All tests passed! Module is ready for production."
    : "✗ Some tests failed. Check the steps above for details.";

  const statusCode = testResult.ok ? 200 : 500;
  return NextResponse.json(testResult, { status: statusCode });
}
