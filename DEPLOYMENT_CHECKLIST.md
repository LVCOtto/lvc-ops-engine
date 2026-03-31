# Email System - Deployment Checklist

## Phase 1: Configuration ⚙️

### 1.1 Environment Variables
- [ ] Open or create `.env.local`
- [ ] Add email configuration:
```env
EMAIL_SERVICE_PROVIDER=nodemailer
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-username
SMTP_PASS=your-password
EMAIL_FROM_ADDRESS=results@company.com
EMAIL_RECIPIENT=your-email@company.com
EMAIL_AUTO_SEND_ON_SUCCESS=true
EMAIL_RETRY_ATTEMPTS=3
EMAIL_RETRY_DELAY_MS=1000
```

### 1.2 Verify Dependencies
```bash
# Check nodemailer is installed
npm list nodemailer

# If not installed, run:
npm install
```

---

## Phase 2: Testing ✅

### 2.1 Initialize System
```bash
# Call initialization endpoint
curl http://localhost:3000/api/init

# Expected: { "ok": true, "initialized": true }
```

### 2.2 Run Email System Tests
```bash
# Start development server (in another terminal)
npm run dev

# Run comprehensive test suite
curl http://localhost:3000/api/email/test

# Expected: All tests PASS, email service ready
```

### 2.3 Send Test Email
```bash
curl -X POST http://localhost:3000/api/modules/missing-part-numbers/send-result \
  -H "Content-Type: application/json" \
  -d '{
    "caseId": "TEST-001",
    "jobNumber": "TEST-JOB",
    "machineText": "Test Machine",
    "runId": "TEST-RUN-001",
    "result": {
      "summary": "Test email from email system",
      "confidence": "High",
      "requiresReview": false,
      "suggestedParts": [],
      "recommendations": ["This is a test email"],
      "outputStatus": "Ready"
    }
  }'

# Expected: { "success": true, "messageId": "...", "deliveredAt": "..." }
```

### 2.4 Check Delivery Logs
```bash
# View recent logs
curl "http://localhost:3000/api/modules/missing-part-numbers/email-logs"

# Expected: Log entries showing test email delivery

# Get delivery statistics
curl "http://localhost:3000/api/modules/missing-part-numbers/email-logs?type=stats"

# Expected: Stats showing total, successful, failed counts
```

---

## Phase 3: Integration 🔌

### 3.1 Run Module Test
```bash
# Use the Missing Part Numbers module UI to:
1. Navigate to: http://localhost:3000/modules/missing-part-numbers
2. Create a test case
3. Run the AI analysis
4. Wait for completion
5. If EMAIL_AUTO_SEND_ON_SUCCESS=true, email sends automatically
```

### 3.2 Check Results UI
```bash
# View results page shows email status:
1. Navigate to results output page
2. Scroll to "Email Delivery" section
3. Should show status: "Email sent successfully" (if auto-send enabled)
4. Or button: "Send Email" (if manual)
```

### 3.3 Verify Logs
```bash
# Check email audit logs
tail -f ./logs/email/audit.jsonl

# Should see JSON entry with:
# - "success": true
# - "recipient": your email
# - "timestamp": current date/time
```

---

## Phase 4: Monitor & Maintain 📊

### 4.1 Monitor Delivery
```bash
# Check success rate daily/weekly
curl "http://localhost:3000/api/modules/missing-part-numbers/email-logs?type=stats"

# Look for issues if success rate < 95%
```

### 4.2 Clean Old Logs (Optional, Monthly)
```bash
# In Node REPL:
const { getEmailAuditLogger } = require('./lib/email-audit-log');
const logger = getEmailAuditLogger();
logger.cleanOldLogs(30);  // Remove logs older than 30 days
```

### 4.3 Troubleshoot Issues

**If emails not sending:**
```bash
# 1. Check config
grep EMAIL .env.local

# 2. Run diagnostic
curl http://localhost:3000/api/email/test

# 3. Check SMTP connectivity
npx -y nodemailer test {SMTP_HOST} {SMTP_PORT}

# 4. Review error logs
tail -100 ./logs/email/audit.jsonl | grep '"success":false'
```

---

## Phase 5: Optional Enhancements 🎁

### 5.1 Customize Email Template
Edit: `lib/email-templates/missing-part-numbers-template.ts`
- Update company branding
- Modify colors
- Change layout
- Add additional sections

### 5.2 Add Multiple Recipients
Update config:
```env
# To support multiple recipients, update code in:
# modules/missing-part-numbers/email-action.ts
# Set: const recipients = ['email1@co.com', 'email2@co.com'];
```

### 5.3 Enable Digest Emails
Create new action handler:
```typescript
// modules/missing-part-numbers/digest-action.ts
// Sends daily/weekly summary emails
```

---

## Phase 6: Production Deployment 🚀

### 6.1 Pre-Production
```bash
# Build for production
npm run build

# Expected: Build succeeds (Turbopack)
# TypeScript errors are pre-existing, not email-related
```

### 6.2 Deploy to Production
```bash
# 1. Update .env.local on production server with:
#    - Real SMTP server credentials
#    - Production email addresses
#    - Real domain address

# 2. Start production server:
npm run start

# 3. Call init endpoint:
curl https://yourdomain.com/api/init

# 4. Verify:
curl https://yourdomain.com/api/email/test
```

### 6.3 Monitor
- Set up log rotation for `./logs/email/audit.jsonl`
- Monitor success rate weekly
- Set alerts on failure > 10%
- Review failed deliveries in logs

---

## Rollback Plan (If Needed)

### To temporarily disable auto-send:
```env
EMAIL_AUTO_SEND_ON_SUCCESS=false
```

### To disable email sending completely:
```env
SMTP_HOST=disabled
```

### To revert implementation:
```bash
git revert <commit-hash>  # Revert to before implementation
```

---

## Success Criteria ✅

- [ ] Emails send successfully to configured recipient
- [ ] No TypeScript errors (pre-existing ones acceptable)
- [ ] Test email received with proper formatting
- [ ] Logs show delivery attempts
- [ ] UI displays email status
- [ ] Auto-send triggers on successful runs
- [ ] Retry logic works on SMTP failures

---

## Documentation Reference

| Document | Purpose |
|----------|---------|
| `EMAIL_QUICK_START.md` | 5-minute setup guide |
| `EMAIL_ACTION_GUIDE.md` | Complete API reference |
| `ACTION_OUTPUT_IMPLEMENTATION_PLAN.md` | Technical architecture |
| `IMPLEMENTATION_COMPLETE.md` | What was built |
| `.env.example` | Configuration template |

---

## Common Issues & Solutions

### Issue: No email received
**Check:**
1. Email address in logs: `grep "recipient" ./logs/email/audit.jsonl`
2. "success" field = true
3. Spam folder - add results@company.com to contacts
4. SMTP credentials valid

### Issue: Test passes but auto-send doesn't work
**Check:**
1. `EMAIL_AUTO_SEND_ON_SUCCESS=true` is set
2. Module run status = "Completed"
3. Browser console for errors
4. Check network tab for API calls

### Issue: SMTP Auth Error
**Fix:**
1. Verify credentials in `.env.local`
2. Check if auth is required at all
3. For Gmail: Use app password, not account password
4. For SendGrid: Future implementation

---

## Support Contacts

- **Technical Questions:** Check `EMAIL_ACTION_GUIDE.md`
- **Setup Help:** See `EMAIL_QUICK_START.md`
- **Architecture:** See `ACTION_OUTPUT_IMPLEMENTATION_PLAN.md`
- **Bugs/Issues:** Review `./logs/email/audit.jsonl`

---

## Final Checklist

- [ ] Configuration in `.env.local`
- [ ] Dependencies installed (`npm install`)
- [ ] System initialized (`GET /api/init`)  
- [ ] Tests pass (`GET /api/email/test`)
- [ ] Test email received
- [ ] Auto-send verified (if enabled)
- [ ] Logs checked
- [ ] UI shows delivery status
- [ ] Ready for production

---

**Status: Ready for Deployment** ✅

Once you've completed this checklist, the email system is fully operational and can be used in production.
