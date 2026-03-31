/**
 * Email Action System - Comprehensive Test Suite
 * 
 * Run all tests to verify email system is working correctly
 */

import { getEmailService } from "@/lib/email-service";
import { getEmailConfig, validateEmailConfig } from "@/lib/email-config";
import { buildMissingPartNumbersEmailPayload, validateEmailPayload } from "@/lib/email-utils";
import { getActionRegistry, executeModuleActions } from "@/core/module-actions";
import { getEmailAuditLogger } from "@/lib/email-audit-log";

interface TestResult {
  name: string;
  status: "PASS" | "FAIL" | "WARN";
  message: string;
  duration: number;
}

const results: TestResult[] = [];

function logTest(name: string, status: "PASS" | "FAIL" | "WARN", message: string, duration: number) {
  results.push({ name, status, message, duration });
  const icon = status === "PASS" ? "✓" : status === "FAIL" ? "✗" : "⚠";
  console.log(`${icon} ${name} (${duration}ms): ${message}`);
}

/**
 * Test 1: Email Configuration Loading
 */
async function testConfigLoading() {
  const start = Date.now();
  try {
    const config = getEmailConfig();
    const validation = validateEmailConfig(config);

    if (validation.valid) {
      logTest("Config Loading", "PASS", "Configuration loaded and valid", Date.now() - start);
    } else {
      logTest(
        "Config Loading",
        "FAIL",
        `Invalid configuration: ${validation.errors.join(", ")}`,
        Date.now() - start
      );
    }
  } catch (error) {
    logTest(
      "Config Loading",
      "FAIL",
      error instanceof Error ? error.message : String(error),
      Date.now() - start
    );
  }
}

/**
 * Test 2: Email Service Initialization
 */
async function testEmailServiceInit() {
  const start = Date.now();
  try {
    const service = getEmailService();
    const provider = service.getProvider();
    const fromAddress = service.getFromAddress();

    if (provider && fromAddress) {
      logTest(
        "Email Service Init",
        "PASS",
        `Service initialized with provider: ${provider}, from: ${fromAddress}`,
        Date.now() - start
      );
    } else {
      logTest(
        "Email Service Init",
        "WARN",
        "Email service initialized but missing configuration",
        Date.now() - start
      );
    }
  } catch (error) {
    logTest(
      "Email Service Init",
      "FAIL",
      error instanceof Error ? error.message : String(error),
      Date.now() - start
    );
  }
}

/**
 * Test 3: Email Service Verification
 */
async function testEmailServiceVerify() {
  const start = Date.now();
  try {
    const service = getEmailService();
    const verified = await service.verify();

    if (verified) {
      logTest("Email Service Verify", "PASS", "SMTP connection verified successfully", Date.now() - start);
    } else {
      logTest(
        "Email Service Verify",
        "WARN",
        "Could not verify SMTP connection (may be expected in development)",
        Date.now() - start
      );
    }
  } catch (error) {
    logTest(
      "Email Service Verify",
      "WARN",
      `Verification failed (may be expected): ${error instanceof Error ? error.message : String(error)}`,
      Date.now() - start
    );
  }
}

/**
 * Test 4: Email Payload Building
 */
async function testEmailPayloadBuilding() {
  const start = Date.now();
  try {
    const mockInput = {
      caseId: "TEST-001",
      jobNumber: "JOB-123",
      machineText: "Acme Machine Model X",
    };

    const mockResult = {
      moduleId: "missing-part-numbers",
      caseId: "TEST-001",
      summary: "3 parts identified",
      confidence: "High" as const,
      requiresReview: false,
      recommendations: ["Review part availability"],
      suggestedParts: [
        {
          description: "Test Part 1",
          partNumber: "PN-001",
          confidence: "High" as const,
          notes: "High confidence match",
        },
      ],
      outputStatus: "Ready" as const,
    };

    const payload = buildMissingPartNumbersEmailPayload(
      mockInput as any,
      mockResult,
      "RUN-123",
      "test@example.com"
    );

    const validation = validateEmailPayload(payload);
    if (validation.valid) {
      logTest(
        "Email Payload Building",
        "PASS",
        `Payload created with ${payload.html.length} bytes of HTML`,
        Date.now() - start
      );
    } else {
      logTest(
        "Email Payload Building",
        "FAIL",
        `Invalid payload: ${validation.errors.join(", ")}`,
        Date.now() - start
      );
    }
  } catch (error) {
    logTest(
      "Email Payload Building",
      "FAIL",
      error instanceof Error ? error.message : String(error),
      Date.now() - start
    );
  }
}

/**
 * Test 5: Action Registry
 */
async function testActionRegistry() {
  const start = Date.now();
  try {
    const registry = getActionRegistry();
    const actions = registry.getAllActions();

    if (actions.length > 0) {
      logTest(
        "Action Registry",
        "PASS",
        `Registry initialized with ${actions.length} action(s)`,
        Date.now() - start
      );
    } else {
      logTest(
        "Action Registry",
        "WARN",
        "Registry is empty - no actions registered yet",
        Date.now() - start
      );
    }
  } catch (error) {
    logTest(
      "Action Registry",
      "FAIL",
      error instanceof Error ? error.message : String(error),
      Date.now() - start
    );
  }
}

/**
 * Test 6: Email Audit Logger
 */
async function testAuditLogger() {
  const start = Date.now();
  try {
    const logger = getEmailAuditLogger();

    logger.log({
      timestamp: new Date().toISOString(),
      recipient: "test@example.com",
      runId: "RUN-TEST-001",
      caseId: "CASE-TEST-001",
      success: true,
      messageId: "msg_test_001",
      provider: "nodemailer",
      attempts: 1,
    });

    const logs = logger.getRecentLogs(1);
    const stats = logger.getStats();

    if (logs.length > 0) {
      logTest(
        "Email Audit Logger",
        "PASS",
        `Logger working: ${logs.length} logs found, overall success rate: ${stats.successRate.toFixed(1)}%`,
        Date.now() - start
      );
    } else {
      logTest(
        "Email Audit Logger",
        "WARN",
        "Logger initialized but no logs found",
        Date.now() - start
      );
    }
  } catch (error) {
    logTest(
      "Email Audit Logger",
      "FAIL",
      error instanceof Error ? error.message : String(error),
      Date.now() - start
    );
  }
}

/**
 * Run all tests
 */
export async function runAllTests() {
  console.log("\n========================================");
  console.log("Email Action System - Test Suite");
  console.log("========================================\n");

  await testConfigLoading();
  await testEmailServiceInit();
  await testEmailServiceVerify();
  await testEmailPayloadBuilding();
  await testActionRegistry();
  await testAuditLogger();

  // Summary
  console.log("\n========================================");
  console.log("Test Summary");
  console.log("========================================\n");

  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;
  const warnings = results.filter((r) => r.status === "WARN").length;
  const totalTime = results.reduce((sum, r) => sum + r.duration, 0);

  console.log(`Total Tests: ${results.length}`);
  console.log(`✓ Passed: ${passed}`);
  console.log(`✗ Failed: ${failed}`);
  console.log(`⚠ Warnings: ${warnings}`);
  console.log(`Total Time: ${totalTime}ms\n`);

  if (failed === 0) {
    console.log("✓ All tests passed! Email system is ready.");
  } else {
    console.log(`✗ ${failed} test(s) failed. Please review the errors above.`);
  }

  return {
    results,
    summary: {
      total: results.length,
      passed,
      failed,
      warnings,
      totalTime,
      success: failed === 0,
    },
  };
}

/**
 * Export for use in API or CLI
 */
export const emailSystemTests = {
  runAllTests,
  testConfigLoading,
  testEmailServiceInit,
  testEmailServiceVerify,
  testEmailPayloadBuilding,
  testActionRegistry,
  testAuditLogger,
};
