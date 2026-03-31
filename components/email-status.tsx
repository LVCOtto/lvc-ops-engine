"use client";

import { useState } from "react";

interface EmailStatusProps {
  runId: string;
  caseId: string;
  jobNumber?: string;
  machineText: string;
  result: {
    summary: string;
    confidence: "High" | "Medium" | "Low";
    requiresReview: boolean;
    suggestedParts: Array<any>;
    recommendations: string[];
    outputStatus?: string;
  };
  emailDeliveryStatus?: "Pending" | "Sent" | "Failed";
  emailSentAt?: string;
  emailError?: string;
  onEmailSent?: () => void;
}

export default function EmailStatus({
  runId,
  caseId,
  jobNumber,
  machineText,
  result,
  emailDeliveryStatus,
  emailSentAt,
  emailError,
  onEmailSent,
}: EmailStatusProps) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(emailError || null);
  const [success, setSuccess] = useState(false);
  const [messageId, setMessageId] = useState<string | null>(null);

  const handleSendEmail = async () => {
    setSending(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/modules/missing-part-numbers/send-result", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          caseId,
          jobNumber: jobNumber || "unknown",
          machineText,
          result,
          runId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setMessageId(data.messageId);
        setError(null);
        if (onEmailSent) {
          onEmailSent();
        }

        // Clear success message after 5 seconds
        setTimeout(() => setSuccess(false), 5000);
      } else {
        setError(data.error || "Failed to send email");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSending(false);
    }
  };

  const getStatusDisplay = () => {
    if (emailDeliveryStatus === "Sent" || success) {
      return (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-green-800">Email sent successfully</p>
                {emailSentAt || success ? (
                  <p className="text-xs text-green-700">
                    {new Date(emailSentAt || new Date()).toLocaleString()}
                  </p>
                ) : null}
                {messageId && (
                  <p className="text-xs text-green-600">ID: {messageId.substring(0, 20)}...</p>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (emailDeliveryStatus === "Failed" || error) {
      return (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 5.5H2M18 10h-2m2 4.5H2m14-9h2m-2 4.5h2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">Failed to send email</p>
                <p className="text-xs text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm text-slate-600">No email sent yet</p>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div>
        <h4 className="text-sm font-semibold text-slate-900 mb-2">Email Delivery</h4>
        {getStatusDisplay()}
      </div>

      {emailDeliveryStatus !== "Sent" && !success && (
        <button
          onClick={handleSendEmail}
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-slate-400 transition-colors"
        >
          {sending ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Sending...
            </>
          ) : (
            <>
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              Send Email
            </>
          )}
        </button>
      )}
    </div>
  );
}
