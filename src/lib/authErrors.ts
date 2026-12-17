export const MIN_PASSWORD_LENGTH = 8;

/**
 * Convert raw Firebase Authentication / network errors into safe, plain-English
 * messages without leaking SDK internals or aiding email enumeration.
 */
export function getSafeAuthErrorMessage(
  err: unknown,
  fallback: string
): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-email':
      return 'Invalid email or password. Please check your details and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return `Password is too weak. Please choose at least ${MIN_PASSWORD_LENGTH} characters.`;
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. Please try again.';
    case 'auth/popup-blocked':
      return 'Google sign-in pop-up was blocked by your browser. Please allow pop-ups and retry.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/requires-recent-login':
      return 'For your security, please log out and sign in again before performing this action.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'This reset link is invalid or has expired. Please request a new reset link.';
    default:
      return fallback;
  }
}
