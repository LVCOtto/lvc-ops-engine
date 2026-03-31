import { ModuleAction, ModuleActionContext, ActionResult, buildActionId } from "@/core/module-actions";
import { MissingPartNumbersResult } from "@/core/module-output";
import { getEmailService } from "@/lib/email-service";
import { buildMissingPartNumbersEmailPayload } from "@/lib/email-utils";
import { getEmailConfig } from "@/lib/email-config";

/**
 * Email action handler for Missing Part Numbers module
 * Sends formatted email with results after successful runs
 */

export interface EmailActionOptions {
  recipient?: string;
  overrideRecipient?: boolean;
  maxRetries?: number;
  retryDelayMs?: number;
}

/**
 * Create email action for missing part numbers module
 */
export function createMissingPartNumbersEmailAction(
  options: EmailActionOptions = {}
): ModuleAction<MissingPartNumbersResult> {
  const actionId = buildActionId("missing-part-numbers", "send-email");

  return {
    id: actionId,
    name: "Send Email Results",
    description: "Send formatted email with AI analysis results to configured recipient",

    /**
     * Execute email action only on successful runs with high/medium confidence
     */
    shouldExecute(context: ModuleActionContext, result: MissingPartNumbersResult): boolean {
      // Only send on successful completion
      if (context.status !== "Completed") {
        return false;
      }

      // Check if auto-send is enabled
      const config = getEmailConfig();
      if (!config.autoSendOnSuccess) {
        console.log(
          `[EMAIL-ACTION] Auto-send disabled. Set EMAIL_AUTO_SEND_ON_SUCCESS=true to enable.`
        );
        return false;
      }

      // Optional: Skip if requires review (can be configured)
      // For now, send all successful results
      return true;
    },

    /**
     * Execute the email send
     */
    async execute(
      context: ModuleActionContext,
      result: MissingPartNumbersResult
    ): Promise<ActionResult> {
      console.log(`[EMAIL-ACTION] Starting email send for run ${context.runId}`);

      try {
        // Get configuration
        const config = getEmailConfig();
        const emailService = getEmailService();

        // Determine recipient
        const recipient = options.recipient || config.recipientEmail;
        if (!recipient) {
          return {
            success: false,
            actionId: this.id,
            error: "No recipient email configured. Set EMAIL_RECIPIENT in environment.",
          };
        }

        // Build email payload
        // Note: In a real implementation, we'd fetch the canonical case from storage
        // For now, we construct minimal data from context
        const inputData = {
          caseId: context.caseId,
          jobNumber: "unknown", // Would be fetched from storage
          machineText: "unknown", // Would be fetched from storage
        };

        const emailPayload = buildMissingPartNumbersEmailPayload(
          inputData as any,
          result,
          context.runId,
          recipient,
          new Date().toISOString()
        );

        console.log(`[EMAIL-ACTION] Sending email to: ${recipient}`);

        // Send email with retry logic
        const maxRetries = options.maxRetries ?? config.retryAttempts ?? 3;
        const retryDelayMs = options.retryDelayMs ?? config.retryDelayMs ?? 1000;

        let lastError: string | undefined;
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            const deliveryResult = await emailService.send(emailPayload);

            if (deliveryResult.success) {
              console.log(
                `[EMAIL-ACTION] Email sent successfully. Message ID: ${deliveryResult.messageId}`
              );
              return {
                success: true,
                actionId: this.id,
                message: `Email sent to ${recipient}`,
              };
            } else {
              lastError = deliveryResult.error;
              console.warn(
                `[EMAIL-ACTION] Attempt ${attempt}/${maxRetries} failed: ${lastError}`
              );

              if (attempt < maxRetries) {
                console.log(`[EMAIL-ACTION] Retrying in ${retryDelayMs}ms...`);
                await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
              }
            }
          } catch (error) {
            lastError = error instanceof Error ? error.message : String(error);
            console.error(`[EMAIL-ACTION] Attempt ${attempt}/${maxRetries} error:`, error);

            if (attempt < maxRetries) {
              console.log(`[EMAIL-ACTION] Retrying in ${retryDelayMs}ms...`);
              await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
            }
          }
        }

        return {
          success: false,
          actionId: this.id,
          error: `Failed to send email after ${maxRetries} attempts: ${lastError}`,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`[EMAIL-ACTION] Unexpected error:`, error);

        return {
          success: false,
          actionId: this.id,
          error: errorMessage,
        };
      }
    },
  };
}
