import { EmailPayload } from "@/lib/email-service";
import { generateMissingPartNumbersEmailHTML } from "@/lib/email-templates/missing-part-numbers-template";
import { MissingPartNumbersResult } from "@/core/module-output";
import { MissingPartNumbersCanonicalCase } from "@/core/canonical-case";

/**
 * Build email payload for Missing Part Numbers module results
 */
export function buildMissingPartNumbersEmailPayload(
  input: MissingPartNumbersCanonicalCase,
  result: MissingPartNumbersResult,
  runId: string,
  recipient: string | string[],
  processedAt: string = new Date().toISOString()
): EmailPayload {
  const html = generateMissingPartNumbersEmailHTML({
    caseId: input.caseId,
    jobNumber: input.jobNumber || "N/A",
    machineText: input.machineText,
    result,
    runId,
    processedAt,
  });

  const subjectPrefix = result.requiresReview ? "[REVIEW REQUIRED]" : "[ANALYSIS COMPLETE]";
  const partCount = result.suggestedParts.length;
  const partCountText = partCount === 0 ? "No parts" : `${partCount} part${partCount !== 1 ? "s" : ""}`;

  return {
    to: recipient,
    subject: `${subjectPrefix} Missing Part Numbers - Job ${input.jobNumber || input.caseId} (${partCountText})`,
    html,
    tags: ["missing-part-numbers", "ai-results", result.requiresReview ? "requires-review" : "approved"],
  };
}

/**
 * Format email subject line with key metrics
 */
export function formatEmailSubject(
  jobNumber: string | undefined,
  caseId: string,
  partCount: number,
  requiresReview: boolean
): string {
  const prefix = requiresReview ? "[⚠️ REVIEW]" : "[✓ RESULTS]";
  const partText = partCount === 1 ? "1 part" : `${partCount} parts`;
  const ref = jobNumber ? `Job ${jobNumber}` : `Case ${caseId}`;

  return `${prefix} Missing Parts: ${ref} (${partText})`;
}

/**
 * Validate email payload before sending
 */
export function validateEmailPayload(payload: EmailPayload): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!payload.to) {
    errors.push("Recipient email address is required");
  } else if (Array.isArray(payload.to)) {
    if (payload.to.length === 0) {
      errors.push("At least one recipient email address is required");
    }
    payload.to.forEach((email, index) => {
      if (!isValidEmail(email)) {
        errors.push(`Recipient ${index + 1} email address is invalid: ${email}`);
      }
    });
  } else if (!isValidEmail(payload.to)) {
    errors.push(`Recipient email address is invalid: ${payload.to}`);
  }

  if (!payload.subject || payload.subject.trim() === "") {
    errors.push("Email subject is required");
  } else if (payload.subject.length > 200) {
    errors.push("Email subject is too long (max 200 characters)");
  }

  if (!payload.html || payload.html.trim() === "") {
    errors.push("Email body (HTML) is required");
  } else if (payload.html.length > 1000000) {
    errors.push("Email body is too large (max 1MB)");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Check if email address is valid
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Create plain text version from HTML (simple version)
 * For enhanced email clients that support both HTML and plain text
 */
export function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}
