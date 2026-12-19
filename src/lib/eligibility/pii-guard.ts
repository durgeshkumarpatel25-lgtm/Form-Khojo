/**
 * Privacy Guard: Prevents citizens from accidentally submitting sensitive
 * credentials like Aadhaar numbers, bank accounts, OTPs, or passwords.
 */
const AADHAAR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/;
const SENSITIVE_KEYWORDS_REGEX =
  /\b(aadhaar|aadhar|uidai|otp|pin|password|passcode|ifsc|cvv|account\s*no|bank\s*account)\b/i;

export function detectSensitiveCitizenInput(text?: string): {
  blocked: boolean;
  reason?: string;
} {
  if (!text) return { blocked: false };
  if (AADHAAR_REGEX.test(text)) {
    return {
      blocked: true,
      reason:
        "Please do NOT enter Aadhaar numbers. FormKhojo never collects Aadhaar, bank details, OTPs, or passwords.",
    };
  }
  if (SENSITIVE_KEYWORDS_REGEX.test(text)) {
    return {
      blocked: true,
      reason:
        "Sensitive terms detected (Aadhaar/Bank/OTP/Password). Never share personal financial or identity credentials here.",
    };
  }
  return { blocked: false };
}
