import { NextResponse, NextRequest } from "next/server";
import { getEmailService, EmailPayload } from "@/lib/email-service";
import { getEmailConfig } from "@/lib/email-config";
import { validateEmailPayload, buildMissingPartNumbersEmailPayload } from "@/lib/email-utils";

/**
 * POST /api/modules/missing-part-numbers/send-result
 * 
 * Send email with module results to configured recipient
 * 
 * Request body:
 * {
 *   caseId: string;
 *   jobNumber?: string;
 *   machineText: string;
 *   result: MissingPartNumbersResult (complete result object);
 *   runId: string;
 *   recipient?: string; // Override default recipient
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { caseId, jobNumber, machineText, result, runId, recipient: recipientOverride } = body;

    // Validate required fields
    if (!caseId || !result || !runId) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: caseId, result, runId",
        },
        { status: 400 }
      );
    }

    if (!machineText) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required field: machineText",
        },
        { status: 400 }
      );
    }

    // Get configuration
    const config = getEmailConfig();
    const recipient = recipientOverride || config.recipientEmail;

    if (!recipient) {
      return NextResponse.json(
        {
          success: false,
          error: "No recipient email configured. Set EMAIL_RECIPIENT in environment.",
        },
        { status: 500 }
      );
    }

    // Build email payload
    const emailPayload = buildMissingPartNumbersEmailPayload(
      {
        caseId,
        jobNumber: jobNumber || "N/A",
        machineText,
      } as any,
      result,
      runId,
      recipient,
      new Date().toISOString()
    );

    // Validate email payload
    const validation = validateEmailPayload(emailPayload);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email payload",
          details: validation.errors,
        },
        { status: 400 }
      );
    }

    // Send email
    const emailService = getEmailService();
    const deliveryResult = await emailService.send(emailPayload);

    if (deliveryResult.success) {
      console.log(`[SEND-RESULT-API] Email sent successfully. Message ID: ${deliveryResult.messageId}`);

      return NextResponse.json(
        {
          success: true,
          messageId: deliveryResult.messageId,
          deliveredAt: deliveryResult.deliveredAt,
          recipient,
          message: "Email sent successfully",
        },
        { status: 200 }
      );
    } else {
      console.error(`[SEND-RESULT-API] Email send failed: ${deliveryResult.error}`);

      return NextResponse.json(
        {
          success: false,
          error: deliveryResult.error || "Failed to send email",
        },
        { status: 500 }
      );
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[SEND-RESULT-API] Unexpected error:`, error);

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/modules/missing-part-numbers/send-result
 * 
 * Health check / configuration info endpoint
 */
export async function GET() {
  const config = getEmailConfig();
  const emailService = getEmailService();
  const provider = emailService.getProvider();

  return NextResponse.json(
    {
      ok: true,
      provider,
      fromAddress: emailService.getFromAddress(),
      recipientEmailConfigured: !!config.recipientEmail,
      autoSendEnabled: config.autoSendOnSuccess,
    },
    { status: 200 }
  );
}
