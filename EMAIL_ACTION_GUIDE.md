# Email Action/Output Module - Implementation Guide

## Overview

The email action/output module enables automatic delivery of AI analysis results via email. When a module run completes successfully, the system can automatically send a professionally formatted email with all results to a configured recipient.

## Configuration

### Environment Variables

Add these to your `.env.local` file:

```env
# Email Service Configuration
EMAIL_SERVICE_PROVIDER=nodemailer
EMAIL_FROM_ADDRESS=results@your-domain.com
EMAIL_RECIPIENT=your-email@company.com

# SMTP Configuration (for nodemailer)
SMTP_HOST=localhost
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password

# Optional Settings
EMAIL_AUTO_SEND_ON_SUCCESS=true
EMAIL_RETRY_ATTEMPTS=3
EMAIL_RETRY_DELAY_MS=1000
```

### Required Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure SMTP Server**
   - Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
   - Or use a services like SendGrid, Resend, or AWS SES

3. **Set Recipient Email**
   - Set `EMAIL_RECIPIENT` to your email address
   - This is where module results will be sent

## Usage

### Automatic Email Sending

With `EMAIL_AUTO_SEND_ON_SUCCESS=true`, emails are sent automatically after successful module runs:

```
Module Run (AI Processing)
    ↓ [Status: "Completed"]
    ↓
Action Handler Triggered
    ↓
Email Built & Sent
    ↓
Delivery Logged
```

### Manual Email Sending

Use the API endpoint to send emails manually:

```typescript
// POST /api/modules/missing-part-numbers/send-result
const response = await fetch("/api/modules/missing-part-numbers/send-result", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    caseId: "CASE-123",
    jobNumber: "JOB-456",
    machineText: "Acme Machine Model X",
    result: {
      // MissingPartNumbersResult object
      summary: "3 parts identified",
      confidence: "High",
      suggestedParts: [...],
      recommendations: [...],
      requiresReview: false,
      outputStatus: "Ready"
    },
    runId: "RUN-1234567890",
    // Optional: override recipient
    recipient: "override@example.com"
  })
});
```

**Response:**
```json
{
  "success": true,
  "messageId": "msg_xxx",
  "deliveredAt": "2026-03-30T10:30:00Z",
  "recipient": "your-email@company.com"
}
```

### Check Email Status

```typescript
// GET /api/modules/missing-part-numbers/send-result
const response = await fetch("/api/modules/missing-part-numbers/send-result");
const status = await response.json();

// Returns:
{
  "ok": true,
  "provider": "nodemailer",
  "fromAddress": "results@your-domain.com",
  "recipientEmailConfigured": true,
  "autoSendEnabled": true
}
```

### View Delivery Logs

```typescript
// GET /api/modules/missing-part-numbers/email-logs
const response = await fetch("/api/modules/missing-part-numbers/email-logs");
const data = await response.json();

// Returns:
{
  "ok": true,
  "count": 5,
  "logs": [
    {
      "timestamp": "2026-03-30T10:30:00Z",
      "recipient": "user@company.com",
      "runId": "RUN-123",
      "caseId": "CASE-123",
      "success": true,
      "messageId": "msg_xxx",
      "provider": "nodemailer",
      "attempts": 1
    }
  ]
}
```

### Filter Logs by Case

```typescript
// GET /api/modules/missing-part-numbers/email-logs?caseId=CASE-123
const response = await fetch(
  "/api/modules/missing-part-numbers/email-logs?caseId=CASE-123"
);
```

### Get Delivery Statistics

```typescript
// GET /api/modules/missing-part-numbers/email-logs?type=stats
const response = await fetch(
  "/api/modules/missing-part-numbers/email-logs?type=stats"
);

// Returns:
{
  "ok": true,
  "type": "stats",
  "total": 142,
  "successful": 138,
  "failed": 4,
  "successRate": 97.18
}
```

## UI Components

### Email Status Component

Display email delivery status in your results view:

```tsx
import EmailStatus from "@/components/email-status";

export default function ResultsPage() {
  return (
    <EmailStatus
      runId="RUN-123"
      caseId="CASE-123"
      jobNumber="JOB-456"
      machineText="Acme Machine"
      result={aiResult}
      emailDeliveryStatus="Sent"
      emailSentAt="2026-03-30T10:30:00Z"
      onEmailSent={() => console.log("Email sent!")}
    />
  );
}
```

**Props:**
- `runId` - Unique run identifier
- `caseId` - Case identifier
- `jobNumber` - Job number (optional)
- `machineText` - Machine description
- `result` - Complete MissingPartNumbersResult object
- `emailDeliveryStatus` - "Pending" | "Sent" | "Failed"
- `emailSentAt` - ISO timestamp when sent
- `emailError` - Error message if failed
- `onEmailSent` - Callback when email sent

## Email Template

The email template includes:

- **Header** - Company branding and module title
- **Case Information** - Case ID, Job #, Machine, Date
- **Analysis Summary** - Key findings and confidence level
- **Part Suggestions** - Table with part numbers and confidence badges
- **Recommendations** - Action items and next steps
- **Audit Trail** - Run ID and metadata
- **Review Flag** - Warning if human review needed

### Template Features

- Professional HTML formatting
- Color-coded confidence indicators
- Responsive design for email clients
- Security: HTML-escaped content
- Mobile-friendly layout

## Error Handling

### Automatic Retry

Failed sends are automatically retried:

```env
EMAIL_RETRY_ATTEMPTS=3      # Number of retries
EMAIL_RETRY_DELAY_MS=1000   # Delay between retries
```

### Error Logging

All email events are logged to: `./logs/email/audit.jsonl`

Each log entry includes:
- Timestamp
- Recipient
- Success/failure status
- Error details (if failed)
- Message ID (if successful)
- Number of attempts

### Monitoring

Check delivery statistics programmatically:

```typescript
import { getEmailAuditLogger } from "@/lib/email-audit-log";

const logger = getEmailAuditLogger();

// Get logs for specific case
const caseLogs = logger.getLogsForCase("CASE-123", 50);

// Get delivery stats
const stats = logger.getStats(
  new Date("2026-03-01"),
  new Date("2026-03-31")
);
console.log(`Success rate: ${stats.successRate.toFixed(2)}%`);

// Clean old logs
logger.cleanOldLogs(30); // Remove logs older than 30 days
```

## Integration with Module Runs

### Automatic Execution

Email actions are automatically executed when:

1. Module run completes with `status: "Completed"`
2. `EMAIL_AUTO_SEND_ON_SUCCESS=true`
3. Email service is properly configured

### Manual Execution

Use the action registry directly in your code:

```typescript
import { getActionRegistry, executeModuleActions } from "@/core/module-actions";

// Actions are registered automatically at startup
const registry = getActionRegistry();

// Execute all applicable actions for a run
const results = await executeModuleActions(
  {
    runId: "RUN-123",
    moduleId: "missing-part-numbers",
    caseId: "CASE-123",
    status: "Completed"
  },
  resultData,
  "missing-part-numbers"
);

console.log(`Executed ${results.length} actions`);
results.forEach(r => {
  console.log(`${r.actionId}: ${r.success ? "✓" : "✗"}`);
  if (!r.success) console.error(`  Error: ${r.error}`);
});
```

## Troubleshooting

### Email Not Sending

**Check Configuration:**
```bash
# Verify endpoint is working
curl http://localhost:3000/api/modules/missing-part-numbers/send-result

# Should return email service status
```

**Enable Auto-send:**
```env
EMAIL_AUTO_SEND_ON_SUCCESS=true
```

**Check Logs:**
```
tail -f logs/email/audit.jsonl
```

### SMTP Connection Issues

**Test SMTP Connection:**
```typescript
import { getEmailService } from "@/lib/email-service";

const service = getEmailService();
const isConnected = await service.verify();
console.log("Email service ready:", isConnected);
```

**Verify Configuration:**
- Check `SMTP_HOST` and `SMTP_PORT`
- Verify credentials in `SMTP_USER` and `SMTP_PASS`
- Ensure `SMTP_SECURE` matches your server (true for 465, false for 587)

### Delivery Failures

**View Failed Deliveries:**
```typescript
const logger = getEmailAuditLogger();
const logs = logger.getRecentLogs(100);
const failures = logs.filter(l => !l.success);
console.log(`Failed deliveries: ${failures.length}`);
failures.forEach(f => console.log(`  - ${f.recipient}: ${f.error}`));
```

## Future Enhancements

- [ ] Multiple recipient support (team, auto-forward)
- [ ] Email template customization
- [ ] Scheduled digest emails
- [ ] Attachment support (PDF exports)
- [ ] Webhook delivery confirmation
- [ ] Integration with other email providers (Resend, SendGrid)
- [ ] Email signature with user information
- [ ] A/B testing of email formats

## Support

For issues or questions:

1. Check the logs: `./logs/email/audit.jsonl`
2. Review environment configuration: `.env.local`
3. Test endpoint: `/api/modules/missing-part-numbers/send-result`
4. Consult configuration docs: `.env.example`
