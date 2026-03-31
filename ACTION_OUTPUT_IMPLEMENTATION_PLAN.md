# Action/Output Module Implementation Plan
## Email Delivery for AI System Results

**Date Created:** March 30, 2026  
**Scope:** Wire up email delivery for successful module runs with properly formatted output  
**Initial Scope:** Send emails only on successful runs to configured recipient

---

## 1. Architecture Overview

### Current Architecture
- **Framework:** Next.js 16.2 + TypeScript
- **Module System:** Missing Part Numbers module with AI processing
- **Result Types:** `MissingPartNumbersResult` with suggestions, confidence, and recommendations
- **Export Targets:** Already defined - `review-queue`, `email-draft`, `table-export`
- **Run State:** Module runs tracked with status (Queued, Running, Completed, Failed)

### Email Workflow
```
Module Run (AI Processing)
  ↓ [Status: "Completed"]
  ↓ [Success Check]
Export Decision Made
  ↓
Email Builder (Template Generation)
  ↓
Email Service (Send)
  ↓
Delivery & Logging
```

---

## 2. Key Components to Build

### 2.1 Email Service Layer
**File:** `lib/email-service.ts`
- Abstraction layer for email sending
- Support for future provider switches (Resend, SendGrid, nodemailer, AWS SES)
- Retry logic and error handling
- Email validation

**Responsibilities:**
- Initialize email client from environment config
- Send emails with structured payload
- Handle rate limiting
- Log delivery attempts

### 2.2 Email Template Engine
**File:** `lib/email-templates/missing-part-numbers-template.ts`
- Build HTML email from module results
- Format part suggestions with confidence indicators
- Include case metadata (job number, machine, date)
- Professional styling with branding

**Template Components:**
- Header with module/company branding
- Case summary section
- Part suggestions table with confidence badges
- Recommendations section
- Audit trail (run ID, date, AI version)

### 2.3 Action Handler
**File:** `core/module-actions.ts` (extend existing)
- Define action interface for post-run processing
- Implement email action executor
- Condition logic (success checks)
- Error isolation (don't fail module on email error)

### 2.4 Export Store Enhancement
**File:** `core/export-store.ts`
- Track exported records with delivery status
- Log email sending attempts
- Store recipient information
- Track delivery failures for retry

### 2.5 API Endpoint
**File:** `app/api/modules/missing-part-numbers/send-result/route.ts`
- POST endpoint to trigger email send
- Validate request payload
- Call email service
- Return delivery status

### 2.6 Configuration & Environment
**File:** `.env.local` (to add)
```
# Email Configuration
EMAIL_SERVICE_PROVIDER=resend|sendgrid|nodemailer|ses
EMAIL_SERVICE_API_KEY=xxx
EMAIL_FROM_ADDRESS=results@your-domain.com
EMAIL_RECIPIENT=your-email@company.com

# Optional Retry Settings
EMAIL_RETRY_ATTEMPTS=3
EMAIL_RETRY_DELAY_MS=1000
```

---

## 3. Implementation Tasks (Phased)

### Phase 1: Foundation (Email Service Infrastructure)

#### Task 1.1: Install Email Dependency
- [ ] Add email library to `package.json`
  - **Recommended:** `resend` (serverless, simple API) or `nodemailer` (self-hosted)
  - Alternative: `@sendgrid/mail` for enterprise scale
- [ ] Run `npm install`

#### Task 1.2: Create Email Service Abstraction
- [ ] Create `lib/email-service.ts` with interface:
  ```typescript
  interface EmailPayload {
    to: string;
    subject: string;
    html: string;
    replyTo?: string;
    tags?: string[];
  }
  
  export class EmailService {
    async send(payload: EmailPayload): Promise<DeliveryResult>;
    async sendBatch(payloads: EmailPayload[]): Promise<DeliveryResult[]>;
  }
  ```
- [ ] Support environment-based provider selection
- [ ] Add retry logic with exponential backoff

#### Task 1.3: Configuration Setup
- [ ] Document required environment variables
- [ ] Create `.env.example` with email settings
- [ ] Add TypeScript validation for email config

### Phase 2: Template & Formatting

#### Task 2.1: Email Template Engine
- [ ] Create `lib/email-templates/missing-part-numbers-template.ts`
- [ ] Build HTML template with:
  - Company header/branding
  - Case summary (Job #, Machine, Date)
  - AI confidence level indicator
  - Structured part suggestions table
  - Recommendations section
  - Audit info (Run ID, Processing time)
- [ ] CSS styling (inline or Tailwind conversion)
- [ ] Support dynamic content injection

#### Task 2.2: Template Utilities
- [ ] Helper function to convert `MissingPartNumbersResult` → email HTML
- [ ] Confidence badge rendering (High/Medium/Low with colors)
- [ ] Date/time formatting utilities
- [ ] Sanitization for any user-generated content

### Phase 3: Integration Points

#### Task 3.1: Module Runner Enhancement
- [ ] Extend `core/module-runner.ts` to:
  - Detect successful runs (status === "Completed")
  - Trigger post-run action handlers
  - Pass run result to action system
- [ ] Add action execution with error isolation

#### Task 3.2: Action Handler System
- [ ] Create/extend `core/module-actions.ts`:
  ```typescript
  export interface ModuleAction {
    id: string;
    name: string;
    condition: (result: ModuleRunResult) => boolean;
    execute: (result: ModuleRunResult) => Promise<void>;
  }
  ```
- [ ] Implement email action handler:
  - Check success condition
  - Build email payload
  - Call email service
  - Log result independently

#### Task 3.3: Export Record Tracking
- [ ] Extend `MissingPartNumbersExportRecord` to include:
  ```typescript
  emailDeliveryStatus?: "Pending" | "Sent" | "Failed";
  emailDeliveryError?: string;
  emailSentAt?: string;
  emailDeliveryAttempts?: number;
  ```
- [ ] Update export decision to set `emailDeliveryStatus`

### Phase 4: API & User Interface

#### Task 4.1: API Endpoint
- [ ] Create `app/api/modules/missing-part-numbers/send-result/route.ts`
- [ ] POST handler:
  ```typescript
  export async function POST(request: Request) {
    const { runId, caseId, recipientOverride } = await request.json();
    // Validate run exists and completed successfully
    // Send email
    // Return: { success, messageId, deliveredAt }
  }
  ```
- [ ] Verify security (authentication if needed)

#### Task 4.2: UI Components
- [ ] Add "Send Email" button to results display
- [ ] Show delivery status message when email sent
- [ ] Display error toast if send fails
- [ ] Link to export history to show email delivery log

#### Task 4.3: Export History View
- [ ] Display email delivery status in exports list
- [ ] Show recipient address
- [ ] Show delivery timestamp
- [ ] Add retry button for failed sends

### Phase 5: Error Handling & Reliability

#### Task 5.1: Error Handling
- [ ] Wrap email sending in try-catch
- [ ] Don't block module completion if email fails
- [ ] Log errors to console and audit trail
- [ ] Implement retry queue for failed sends

#### Task 5.2: Logging & Audit Trail
- [ ] Create `lib/email-audit-log.ts`
- [ ] Log all send attempts with:
  - Timestamp
  - Recipient
  - Result (success/failure)
  - Message ID (for delivery tracking)
  - Error details if failed
- [ ] File-based or database persistence

#### Task 5.3: Testing
- [ ] Add test case for email template rendering
- [ ] Mock email service for integration tests
- [ ] Test error scenarios (API down, invalid recipient, etc.)

### Phase 6: Configuration UI

#### Task 6.1: Settings Panel
- [ ] Create settings component in module dashboard
- [ ] Allow user to configure:
  - Default recipient email(s)
  - Enable/disable auto-send on successful runs
  - Email frequency settings
- [ ] Validate email addresses

#### Task 6.2: Configuration Storage
- [ ] Create `core/module-config-store.ts` for email settings
- [ ] Store in localStorage for now (upgrade to backend later)
- [ ] Use TypeScript for config validation

---

## 4. Success Criteria

### For Initial Release:
- [ ] Emails sent successfully after module completes with status "Completed"
- [ ] Email contains all key information: case ID, machine, results, confidence, suggestions
- [ ] Professional HTML formatting with clear structure
- [ ] Sent to configured recipient without blocking module UI
- [ ] Error handling prevents email failures from affecting module run
- [ ] Delivery status visible in export history

### Optional Enhancements:
- [ ] Email recipient configuration UI
- [ ] Retry failed sends manually or automatically
- [ ] Multiple recipient support
- [ ] Email template customization
- [ ] Delivery webhooks (future)

---

## 5. Data Flow Example

### Successful Run Email Flow:
```
1. User submits case in Missing Part Numbers module
2. Module runs AI processing → status "Completed"
3. Result: MissingPartNumbersResult {
     summary: "3 likely missing parts identified",
     confidence: "High",
     suggestedParts: [...],
     recommendations: [...]
   }
4. Module Runner detects run.status === "Completed"
5. Action Handler triggered with result
6. Email Action executes:
   - Build HTML from template
   - Create EmailPayload
   - Call EmailService.send()
7. Email Service:
   - Validates configuration
   - Sends via configured provider
   - Returns DeliveryResult { success: true, messageId: "..." }
8. Action logs result to export record
9. UI displays "Email sent successfully" status
10. Export history shows delivery status
```

---

## 6. Technology Recommendations

### Email Provider Options:

| Provider | Pros | Cons | Cost |
|----------|------|------|------|
| **Resend** | Simple API, built for React, great DX | Lower volume limits | Free tier + pay-as-you-go |
| **Sendgrid** | Reliable, enterprise grade, full features | More complex setup | Generous free tier |
| **Nodemailer** | Self-hosted, full control, no vendor lock-in | Requires email infrastructure | Free (infrastructure cost) |
| **AWS SES** | Excellent for scale, cost-effective | AWS ecosystem required | ~0.10 per 1000 emails |

**Recommendation for MVP:** Start with **Nodemailer** for flexibility or **Resend** for simplicity

### Required Dependencies:
```json
{
  "nodemailer": "^6.9.0",
  "@types/nodemailer": "^6.4.0"
}
// OR
{
  "resend": "^3.0.0"
}
```

---

## 7. Timeline Estimate

| Phase | Time | Priority |
|-------|------|----------|
| Phase 1: Infrastructure | 2-3 hours | High |
| Phase 2: Templates | 2-3 hours | High |
| Phase 3: Integration | 3-4 hours | High |
| Phase 4: API & UI | 3-4 hours | High |
| Phase 5: Error Handling | 2-3 hours | Medium |
| Phase 6: Config UI | 2-3 hours | Low |
| **Total MVP** | **12-16 hours** | |

---

## 8. Next Steps

1. **Choose email provider** (Resend or Nodemailer recommended)
2. **Set up environment variables** in `.env.local`
3. **Start with Phase 1** - Install and create email service abstraction
4. **Test email sending** with test payload before integration
5. **Integrate with module runner** (Phase 3) to enable automatic sends
6. **Add UI feedback** (Phase 4) to show delivery status

---

## 9. Future Enhancements (Post-MVP)

- [ ] Multiple recipient configuration (team, managers, auto-forward)
- [ ] Email template customization per user
- [ ] Scheduled digest emails (daily/weekly summaries)
- [ ] Email signature with user info
- [ ] Attachments (PDF exports, supporting documents)
- [ ] A/B testing of email formats
- [ ] Email analytics integration
- [ ] Database storage for email records
- [ ] Webhook support for delivery tracking
- [ ] Integration with other modules' output actions

---

## 10. File Structure Summary

```
lib/
  email-service.ts              # Email sending abstraction
  email-templates/
    missing-part-numbers-template.ts  # HTML template builder

core/
  module-actions.ts             # Action handler system (extend)
  export-store.ts               # Export record tracking (enhance)

app/api/modules/missing-part-numbers/
  send-result/
    route.ts                    # POST endpoint for manual send

app/modules/missing-part-numbers/
  output/
    page.tsx                    # Add UI components for email status
```
