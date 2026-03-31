import { MissingPartNumbersResult } from "@/core/module-output";
import { MissingPartNumbersCanonicalCase } from "@/core/canonical-case";

interface EmailTemplateData {
  caseId: string;
  jobNumber: string;
  machineText: string;
  result: MissingPartNumbersResult;
  runId: string;
  processedAt: string;
}

/**
 * Generate HTML email for Missing Part Numbers module results
 * Professional template with styling and clear information hierarchy
 */
export function generateMissingPartNumbersEmailHTML(data: EmailTemplateData): string {
  const {
    caseId,
    jobNumber,
    machineText,
    result,
    runId,
    processedAt,
  } = data;

  const confidenceBadgeColor = {
    High: "#10b981",    // green
    Medium: "#f59e0b",  // amber
    Low: "#ef4444",     // red
  };

  const partsTableHTML = result.suggestedParts
    .map(
      (part) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
        <strong>${escapeHtml(part.description)}</strong>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-family: monospace;">
        ${escapeHtml(part.partNumber)}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">
        <span style="display: inline-block; padding: 4px 8px; border-radius: 4px; background-color: ${confidenceBadgeColor[part.confidence]}; color: white; font-size: 12px; font-weight: 500;">
          ${part.confidence}
        </span>
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; color: #6b7280;">
        ${escapeHtml(part.notes)}
      </td>
    </tr>
  `
    )
    .join("");

  const recommendationsHTML = result.recommendations
    .map(
      (rec) => `
    <li style="margin-bottom: 8px; color: #374151;">
      ${escapeHtml(rec)}
    </li>
  `
    )
    .join("");

  const dateFormatted = new Date(processedAt).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Missing Part Numbers - Analysis Results</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #1f2937;
      background-color: #f9fafb;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background-color: #ffffff;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .header {
      background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
      color: white;
      padding: 32px 24px;
      text-align: center;
      border-bottom: 4px solid #0f172a;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
    }
    .header p {
      margin: 8px 0 0 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .content {
      padding: 32px 24px;
    }
    .section {
      margin-bottom: 32px;
    }
    .section h2 {
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 16px 0;
      padding-bottom: 12px;
      border-bottom: 2px solid #e5e7eb;
      color: #1f2937;
    }
    .case-info {
      background-color: #f3f4f6;
      border-left: 4px solid #3b82f6;
      padding: 16px;
      border-radius: 4px;
      margin-bottom: 24px;
    }
    .case-info-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      font-size: 14px;
    }
    .case-info-row:last-child {
      margin-bottom: 0;
    }
    .case-info-label {
      font-weight: 600;
      color: #4b5563;
      width: 120px;
    }
    .case-info-value {
      color: #1f2937;
      word-break: break-word;
      flex: 1;
    }
    .summary-box {
      background-color: #eff6ff;
      border-left: 4px solid #0ea5e9;
      padding: 16px;
      border-radius: 4px;
      margin-bottom: 24px;
    }
    .summary-box h3 {
      margin: 0 0 12px 0;
      font-size: 14px;
      font-weight: 600;
      color: #0369a1;
    }
    .summary-box p {
      margin: 0;
      color: #1f2937;
      font-size: 14px;
      line-height: 1.6;
    }
    .confidence-high {
      color: #10b981;
      font-weight: 600;
    }
    .confidence-medium {
      color: #f59e0b;
      font-weight: 600;
    }
    .confidence-low {
      color: #ef4444;
      font-weight: 600;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      font-size: 14px;
    }
    table th {
      background-color: #f3f4f6;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      color: #4b5563;
      border-bottom: 2px solid #e5e7eb;
    }
    table td {
      padding: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    table tbody tr:hover {
      background-color: #f9fafb;
    }
    .recommendations-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .recommendations-list li {
      margin-bottom: 12px;
      padding-left: 24px;
      position: relative;
      font-size: 14px;
      color: #374151;
    }
    .recommendations-list li:before {
      content: "→";
      position: absolute;
      left: 0;
      color: #3b82f6;
      font-weight: bold;
    }
    .requirement-review {
      background-color: #fef2f2;
      border-left: 4px solid #ef4444;
      padding: 16px;
      border-radius: 4px;
      margin-top: 24px;
    }
    .requirement-review strong {
      color: #991b1b;
    }
    .footer {
      background-color: #f9fafb;
      padding: 20px 24px;
      border-top: 1px solid #e5e7eb;
      font-size: 12px;
      color: #6b7280;
    }
    .footer-meta {
      margin-bottom: 12px;
    }
    .footer-meta strong {
      color: #4b5563;
    }
    .footer-disclaimer {
      color: #9ca3af;
      font-size: 11px;
      margin-top: 12px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Missing Part Numbers Analysis</h1>
      <p>AI-Assisted Part Number Identification</p>
    </div>

    <div class="content">
      <!-- Case Information Section -->
      <div class="section">
        <h2>Case Information</h2>
        <div class="case-info">
          <div class="case-info-row">
            <span class="case-info-label">Case ID:</span>
            <span class="case-info-value">${escapeHtml(caseId)}</span>
          </div>
          <div class="case-info-row">
            <span class="case-info-label">Job Number:</span>
            <span class="case-info-value">${jobNumber ? escapeHtml(jobNumber) : "N/A"}</span>
          </div>
          <div class="case-info-row">
            <span class="case-info-label">Machine:</span>
            <span class="case-info-value">${escapeHtml(machineText)}</span>
          </div>
          <div class="case-info-row">
            <span class="case-info-label">Processed:</span>
            <span class="case-info-value">${dateFormatted}</span>
          </div>
        </div>
      </div>

      <!-- Summary Section -->
      <div class="section">
        <h2>Analysis Summary</h2>
        <div class="summary-box">
          <h3>Results Overview</h3>
          <p>${escapeHtml(result.summary)}</p>
          <p style="margin-top: 12px;">
            <strong>Overall Confidence:</strong> 
            <span class="confidence-${result.confidence.toLowerCase()}">
              ${result.confidence}
            </span>
          </p>
        </div>
      </div>

      <!-- Suggested Parts Section -->
      ${result.suggestedParts.length > 0 ? `
      <div class="section">
        <h2>Suggested Part Numbers</h2>
        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Part Number</th>
              <th style="text-align: center;">Confidence</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${partsTableHTML}
          </tbody>
        </table>
      </div>
      ` : `
      <div class="section">
        <p style="color: #9ca3af; font-size: 14px;">No part numbers were suggested for this case.</p>
      </div>
      `}

      <!-- Recommendations Section -->
      ${result.recommendations.length > 0 ? `
      <div class="section">
        <h2>Recommendations</h2>
        <ul class="recommendations-list">
          ${recommendationsHTML}
        </ul>
      </div>
      ` : ""}

      <!-- Requires Review Warning -->
      ${result.requiresReview ? `
      <div class="requirement-review">
        <strong>⚠️ Human Review Recommended</strong>
        <p style="margin: 8px 0 0 0; font-size: 13px;">This case has been flagged for human review due to low confidence scores or ambiguous results. Please verify before using in production.</p>
      </div>
      ` : ""}
    </div>

    <div class="footer">
      <div class="footer-meta">
        <strong>Run ID:</strong> ${escapeHtml(runId)}
      </div>
      <div class="footer-meta">
        <strong>Output Status:</strong> ${result.outputStatus || "Draft"}
      </div>
      <div class="footer-disclaimer">
        This email was automatically generated by the LVC Ops Engine AI system. Please review all suggestions before implementation. For support, contact your system administrator.
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * HTML escape utility to prevent injection
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}
