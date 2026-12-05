import { isValidZambianMobile, toE164 } from '../utils/phone';
import { apiPost } from './api';

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;

interface VerifyOtpResponse {
  verified: boolean;
}

export async function requestOtp(phoneInput: string): Promise<void> {
  if (!isValidZambianMobile(phoneInput)) {
    throw new Error('Invalid Zambian mobile number');
  }
  await apiPost<unknown>('/auth/request-otp', { phone: toE164(phoneInput) });
}

export async function verifyOtp(phoneInput: string, code: string): Promise<boolean> {
  const result = await apiPost<VerifyOtpResponse>('/auth/verify-otp', {
    phone: toE164(phoneInput),
    code,
  });
  return result.verified === true;
}
