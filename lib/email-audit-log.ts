import * as fs from "fs";
import * as path from "path";

/**
 * Email audit log entry
 */
export interface EmailAuditLogEntry {
  timestamp: string;
  recipient: string;
  runId: string;
  caseId: string;
  success: boolean;
  messageId?: string;
  error?: string;
  provider: string;
  attempts: number;
}

/**
 * Email audit logger
 * Logs all email sending attempts for audit and debugging
 */
export class EmailAuditLogger {
  private logDir: string;
  private logFile: string;

  constructor() {
    this.logDir = process.env.EMAIL_LOG_DIR || "./logs/email";
    this.logFile = path.join(this.logDir, "audit.jsonl");

    // Ensure log directory exists
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  /**
   * Log an email sending event
   */
  log(entry: EmailAuditLogEntry): void {
    try {
      const line = JSON.stringify(entry) + "\n";
      fs.appendFileSync(this.logFile, line, "utf-8");
      console.log(`[EMAIL-AUDIT] Logged: ${entry.recipient} - ${entry.success ? "SUCCESS" : "FAILED"}`);
    } catch (error) {
      console.error("[EMAIL-AUDIT] Failed to write log:", error);
    }
  }

  /**
   * Get recent log entries
   */
  getRecentLogs(limit: number = 100): EmailAuditLogEntry[] {
    try {
      if (!fs.existsSync(this.logFile)) {
        return [];
      }

      const rawContent = fs.readFileSync(this.logFile, "utf-8");
      const lines = rawContent
        .split("\n")
        .filter((line) => line.trim())
        .map((line) => JSON.parse(line) as EmailAuditLogEntry)
        .slice(-limit);

      return lines;
    } catch (error) {
      console.error("[EMAIL-AUDIT] Failed to read logs:", error);
      return [];
    }
  }

  /**
   * Get logs for specific case
   */
  getLogsForCase(caseId: string, limit: number = 50): EmailAuditLogEntry[] {
    try {
      if (!fs.existsSync(this.logFile)) {
        return [];
      }

      const rawContent = fs.readFileSync(this.logFile, "utf-8");
      const lines = rawContent
        .split("\n")
        .filter((line) => line.trim())
        .map((line) => JSON.parse(line) as EmailAuditLogEntry)
        .filter((entry) => entry.caseId === caseId)
        .slice(-limit);

      return lines;
    } catch (error) {
      console.error("[EMAIL-AUDIT] Failed to read logs for case:", error);
      return [];
    }
  }

  /**
   * Get delivery statistics
   */
  getStats(
    startDate?: Date,
    endDate?: Date
  ): {
    total: number;
    successful: number;
    failed: number;
    successRate: number;
  } {
    try {
      if (!fs.existsSync(this.logFile)) {
        return { total: 0, successful: 0, failed: 0, successRate: 0 };
      }

      const rawContent = fs.readFileSync(this.logFile, "utf-8");
      const entries = rawContent
        .split("\n")
        .filter((line) => line.trim())
        .map((line) => JSON.parse(line) as EmailAuditLogEntry)
        .filter((entry) => {
          const entryTime = new Date(entry.timestamp);
          if (startDate && entryTime < startDate) return false;
          if (endDate && entryTime > endDate) return false;
          return true;
        });

      const successful = entries.filter((e) => e.success).length;
      const failed = entries.filter((e) => !e.success).length;
      const total = entries.length;
      const successRate = total === 0 ? 0 : (successful / total) * 100;

      return {
        total,
        successful,
        failed,
        successRate,
      };
    } catch (error) {
      console.error("[EMAIL-AUDIT] Failed to calculate stats:", error);
      return { total: 0, successful: 0, failed: 0, successRate: 0 };
    }
  }

  /**
   * Clear old logs (for maintenance)
   */
  cleanOldLogs(daysOld: number = 30): number {
    try {
      if (!fs.existsSync(this.logFile)) {
        return 0;
      }

      const rawContent = fs.readFileSync(this.logFile, "utf-8");
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const lines = rawContent.split("\n").filter((line) => line.trim());
      const entries = lines.map((line) => JSON.parse(line) as EmailAuditLogEntry);

      const kept = entries.filter((entry) => new Date(entry.timestamp) > cutoffDate);
      const removed = entries.length - kept.length;

      const newContent = kept.map((entry) => JSON.stringify(entry)).join("\n") + (kept.length > 0 ? "\n" : "");
      fs.writeFileSync(this.logFile, newContent, "utf-8");

      console.log(`[EMAIL-AUDIT] Cleaned ${removed} old log entries (older than ${daysOld} days)`);
      return removed;
    } catch (error) {
      console.error("[EMAIL-AUDIT] Failed to clean old logs:", error);
      return 0;
    }
  }
}

// Singleton instance
let loggerInstance: EmailAuditLogger | null = null;

export function getEmailAuditLogger(): EmailAuditLogger {
  if (!loggerInstance) {
    loggerInstance = new EmailAuditLogger();
  }
  return loggerInstance;
}
