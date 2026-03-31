/**
 * Email configuration and validation utilities
 */

export type EmailServiceProvider = "nodemailer" | "resend" | "sendgrid" | "ses";

export interface EmailConfig {
  provider: EmailServiceProvider;
  fromAddress: string;
  recipientEmail: string;
  autoSendOnSuccess: boolean;
  retryAttempts: number;
  retryDelayMs: number;
  smtpConfig?: {
    host: string;
    port: number;
    secure: boolean;
    user?: string;
    pass?: string;
  };
}

/**
 * Load and validate email configuration from environment
 */
export function loadEmailConfig(): EmailConfig {
  const provider = (process.env.EMAIL_SERVICE_PROVIDER || "nodemailer") as EmailServiceProvider;
  const fromAddress = process.env.EMAIL_FROM_ADDRESS || "noreply@lvc-ops.local";
  const recipientEmail = process.env.EMAIL_RECIPIENT || "admin@lvc-ops.local";
  const autoSendOnSuccess = process.env.EMAIL_AUTO_SEND_ON_SUCCESS === "true";
  const retryAttempts = parseInt(process.env.EMAIL_RETRY_ATTEMPTS || "3");
  const retryDelayMs = parseInt(process.env.EMAIL_RETRY_DELAY_MS || "1000");

  const config: EmailConfig = {
    provider,
    fromAddress,
    recipientEmail,
    autoSendOnSuccess,
    retryAttempts,
    retryDelayMs,
  };

  // Add SMTP config if using nodemailer
  if (provider === "nodemailer") {
    config.smtpConfig = {
      host: process.env.SMTP_HOST || "localhost",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    };
  }

  return config;
}

/**
 * Validate email address format
 */
export function isValidEmailAddress(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate email configuration
 */
export function validateEmailConfig(config: EmailConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!config.fromAddress) {
    errors.push("EMAIL_FROM_ADDRESS is required");
  } else if (!isValidEmailAddress(config.fromAddress)) {
    errors.push("EMAIL_FROM_ADDRESS is not a valid email address");
  }

  if (!config.recipientEmail) {
    errors.push("EMAIL_RECIPIENT is required");
  } else if (!isValidEmailAddress(config.recipientEmail)) {
    errors.push("EMAIL_RECIPIENT is not a valid email address");
  }

  if (config.provider === "nodemailer" && config.smtpConfig) {
    if (!config.smtpConfig.host) {
      errors.push("SMTP_HOST is required for nodemailer provider");
    }
    if (!config.smtpConfig.port || config.smtpConfig.port < 1 || config.smtpConfig.port > 65535) {
      errors.push("SMTP_PORT must be between 1 and 65535");
    }
  }

  if (config.retryAttempts < 0 || config.retryAttempts > 10) {
    errors.push("EMAIL_RETRY_ATTEMPTS must be between 0 and 10");
  }

  if (config.retryDelayMs < 0 || config.retryDelayMs > 60000) {
    errors.push("EMAIL_RETRY_DELAY_MS must be between 0 and 60000");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get email configuration with validation (cached)
 */
let cachedConfig: EmailConfig | null = null;

export function getEmailConfig(): EmailConfig {
  if (!cachedConfig) {
    cachedConfig = loadEmailConfig();
  }
  return cachedConfig;
}
