export const AUTH_ERRORS = {
  INVALID_CREDENTIALS:
    "Invalid email or password. Please check your credentials and try again.",
  EMAIL_NOT_CONFIRMED:
    "Please check your email and click the verification link before signing in.",
  USER_EXISTS:
    "An account with this email already exists. Try signing in instead.",
  WEAK_PASSWORD: "Password must be at least 6 characters long.",
  INVALID_EMAIL: "Please enter a valid email address.",
  NETWORK_ERROR:
    "Network error. Please check your internet connection and try again.",
  UNKNOWN_ERROR: "Something went wrong. Please try again later.",
  SESSION_EXPIRED: "Your session has expired. Please sign in again.",
  PASSWORD_RESET_SENT: "Password reset link sent! Check your email.",
  PASSWORD_UPDATED: "Password updated successfully!",
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_MIN_LENGTH = 6;
