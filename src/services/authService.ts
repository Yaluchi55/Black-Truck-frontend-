import { UserRole } from '../types';
import { isValidZambianMobile, toE164 } from '../utils/phone';
import { ApiError, apiPost } from './api';

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;

const REJECTED_CODE_STATUSES: number[] = [400, 401, 403, 422];

export async function requestOtp(phoneInput: string, role: UserRole): Promise<void> {
  if (!isValidZambianMobile(phoneInput)) {
    throw new Error('Invalid Zambian mobile number');
  }
  await apiPost<unknown>('/api/auth/otp/request', {
    phone: toE164(phoneInput),
    role,
  });
}

export async function verifyOtp(
  phoneInput: string,
  role: UserRole,
  code: string,
): Promise<boolean> {
  try {
    await apiPost<unknown>('/api/auth/otp/verify', {
      phone: toE164(phoneInput),
      role,
      code,
    });
    return true;
  } catch (error) {
    if (error instanceof ApiError && REJECTED_CODE_STATUSES.includes(error.status)) {
      return false;
    }
    throw error;
  }
}
