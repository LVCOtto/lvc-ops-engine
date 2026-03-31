import * as nodemailer from "nodemailer";

export interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  tags?: string[];
}

export interface DeliveryResult {
  success: boolean;
  messageId?: string;
  deliveredAt?: string;
  error?: string;
  attempts?: number;
}

/**
 * Email service abstraction supporting multiple providers
 * Currently configured for Nodemailer (SMTP)
 */
export class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private provider: "nodemailer" | "resend" | "sendgrid" | "ses" = "nodemailer";
  private fromAddress: string;
  private isConfigured: boolean = false;

  constructor() {
    this.fromAddress = process.env.EMAIL_FROM_ADDRESS || "noreply@lvc-ops.local";
    this.initializeProvider();
  }

  private initializeProvider(): void {
    const provider = (process.env.EMAIL_SERVICE_PROVIDER || "nodemailer") as
      | "nodemailer"
      | "resend"
      | "sendgrid"
      | "ses";
    this.provider = provider;

    if (provider === "nodemailer") {
      this.initializeNodemailer();
    } else if (provider === "resend") {
      // Resend will be initialized separately
      console.log("Resend provider configured but not yet implemented");
    } else if (provider === "sendgrid") {
      // SendGrid will be initialized separately
      console.log("SendGrid provider configured but not yet implemented");
    } else if (provider === "ses") {
      // AWS SES will be initialized separately
      console.log("AWS SES provider configured but not yet implemented");
    }
  }

  private initializeNodemailer(): void {
    // Support both direct credentials and connection string
    const smtpHost = process.env.SMTP_HOST || "localhost";
    const smtpPort = parseInt(process.env.SMTP_PORT || "587");
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpSecure = process.env.SMTP_SECURE === "true";

    // For development/testing, allow local SMTP server discovery
    if (smtpHost === "localhost" && !smtpUser) {
      console.warn(
        "[EMAIL-SERVICE] Nodemailer configured for localhost without credentials. This is development-only mode."
      );
    }

    const config: any = {
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
    };

    if (smtpUser) {
      config.auth = {
        user: smtpUser,
        pass: smtpPass,
      };
    }

    this.transporter = nodemailer.createTransport(config as nodemailer.TransportOptions);
    this.isConfigured = true;
  }

  /**
   * Verify email service is properly configured
   */
  async verify(): Promise<boolean> {
    if (!this.isConfigured || this.provider !== "nodemailer") {
      return false;
    }

    try {
      if (this.transporter) {
        await this.transporter.verify();
        console.log("[EMAIL-SERVICE] Verification successful");
        return true;
      }
    } catch (error) {
      console.error("[EMAIL-SERVICE] Verification failed:", error);
      return false;
    }

    return false;
  }

  /**
   * Send a single email
   */
  async send(payload: EmailPayload): Promise<DeliveryResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        error: "Email service not configured",
      };
    }

    if (this.provider !== "nodemailer" || !this.transporter) {
      return {
        success: false,
        error: `Provider ${this.provider} not implemented yet`,
      };
    }

    try {
      const info = await this.transporter.sendMail({
        from: this.fromAddress,
        to: Array.isArray(payload.to) ? payload.to.join(", ") : payload.to,
        subject: payload.subject,
        html: payload.html,
        ...(payload.replyTo && { replyTo: payload.replyTo }),
      });

      return {
        success: true,
        messageId: info.messageId,
        deliveredAt: new Date().toISOString(),
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("[EMAIL-SERVICE] Send failed:", errorMessage);

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Send multiple emails in batch
   */
  async sendBatch(payloads: EmailPayload[]): Promise<DeliveryResult[]> {
    return Promise.all(payloads.map((payload) => this.send(payload)));
  }

  /**
   * Get configured email service provider
   */
  getProvider(): string {
    return this.provider;
  }

  /**
   * Get from address
   */
  getFromAddress(): string {
    return this.fromAddress;
  }
}

// Singleton instance
let emailServiceInstance: EmailService | null = null;

/**
 * Get or create email service instance
 */
export function getEmailService(): EmailService {
  if (!emailServiceInstance) {
    emailServiceInstance = new EmailService();
  }
  return emailServiceInstance;
}
