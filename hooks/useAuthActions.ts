import { AUTH_ERRORS } from "@/constants/auth.constants";
import { useAuth } from "@/contexts/AuthContext";
import { useCallback } from "react";

export function useAuthActions() {
  const auth = useAuth();

  const getErrorMessage = useCallback((error: any): string => {
    if (typeof error === "string") return error;

    const message = error?.message?.toLowerCase() || "";

    if (message.includes("invalid login credentials")) {
      return AUTH_ERRORS.INVALID_CREDENTIALS;
    }
    if (message.includes("email not confirmed")) {
      return AUTH_ERRORS.EMAIL_NOT_CONFIRMED;
    }
    if (message.includes("user already registered")) {
      return AUTH_ERRORS.USER_EXISTS;
    }
    if (message.includes("password should be at least")) {
      return AUTH_ERRORS.WEAK_PASSWORD;
    }
    if (message.includes("unable to validate email")) {
      return AUTH_ERRORS.INVALID_EMAIL;
    }
    if (message.includes("fetch failed") || message.includes("network")) {
      return AUTH_ERRORS.NETWORK_ERROR;
    }

    return error?.message || AUTH_ERRORS.UNKNOWN_ERROR;
  }, []);

  const handleAuthAction = useCallback(
    async (action: () => Promise<void>): Promise<boolean> => {
      try {
        await action();
        return true;
      } catch (err: any) {
        console.error("Auth action error:", err);
        return false;
      }
    },
    []
  );

  return {
    ...auth,
    getErrorMessage,
    handleAuthAction,
    signIn: (email: string, password: string) =>
      handleAuthAction(() => auth.signIn(email, password)),
    signUp: (email: string, password: string) =>
      handleAuthAction(() => auth.signUp(email, password)),
    signOut: () => handleAuthAction(() => auth.signOut()),
  };
}
