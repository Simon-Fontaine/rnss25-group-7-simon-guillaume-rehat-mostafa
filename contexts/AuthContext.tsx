import { queryClient } from "@/lib/queryClient";
import { supabase } from "@/lib/supabase";
import { AuthError } from "@/types/auth.types";
import { Profile, ProfileCreateData } from "@/types/profile.types";
import { Session, User } from "@supabase/supabase-js";
import * as Linking from "expo-linking";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isInitialized: boolean;
  needsOnboarding: boolean;
  error: AuthError | null;
}

interface AuthContextType extends AuthState {
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: (profileData: ProfileCreateData) => Promise<void>;
  updateProfile: (profileData: Partial<ProfileCreateData>) => Promise<void>;
  refreshSession: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

const initialState: AuthState = {
  user: null,
  session: null,
  profile: null,
  isLoading: true,
  isInitialized: false,
  needsOnboarding: false,
  error: null,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(initialState);
  const initializationRef = useRef(false);
  const authListenerRef = useRef<any>(null);

  // Helper to update state
  const updateState = useCallback((updates: Partial<AuthState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    updateState({ error: null });
  }, [updateState]);

  // Fetch user profile with retry
  const fetchProfile = useCallback(
    async (userId: string, retries = 3): Promise<Profile | null> => {
      for (let i = 0; i < retries; i++) {
        try {
          const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .maybeSingle();

          if (error && error.code !== "PGRST116") {
            console.error("Error fetching profile:", error);
            if (i === retries - 1) return null;
            await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
            continue;
          }

          return data;
        } catch (error) {
          console.error("Profile fetch error:", error);
          if (i === retries - 1) return null;
          await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
        }
      }
      return null;
    },
    []
  );

  // Initialize auth state
  const initializeAuth = useCallback(async () => {
    if (initializationRef.current) return;
    initializationRef.current = true;

    console.log("Starting auth initialization...");

    try {
      updateState({ isLoading: true });

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        console.error("Session initialization error:", error);
        updateState({
          isLoading: false,
          isInitialized: true,
          error: { message: error.message, code: "SESSION_ERROR" },
        });
        return;
      }

      if (session?.user) {
        console.log("Found session, fetching profile...");
        const profile = await fetchProfile(session.user.id);
        updateState({
          user: session.user,
          session,
          profile,
          needsOnboarding: !profile,
          isLoading: false,
          isInitialized: true,
        });
      } else {
        console.log("No session found");
        updateState({
          user: null,
          session: null,
          profile: null,
          needsOnboarding: false,
          isLoading: false,
          isInitialized: true,
        });
      }
    } catch (error) {
      console.error("Auth initialization failed:", error);
      updateState({
        isLoading: false,
        isInitialized: true,
        error: {
          message: "Failed to initialize authentication",
          code: "INIT_ERROR",
        },
      });
    }
  }, [fetchProfile, updateState]);

  // Handle deep links with debouncing
  const handleDeepLink = useCallback(
    async (url: string) => {
      if (!url || !state.isInitialized) return;

      try {
        const parsedUrl = Linking.parse(url);
        const { access_token, refresh_token, type } =
          parsedUrl.queryParams as any;

        if (access_token && refresh_token && type === "signup") {
          console.log("Handling email verification deep link");

          const { data, error } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });

          if (error) {
            console.error("Session set error:", error);
            return;
          }

          if (data.user) {
            const profile = await fetchProfile(data.user.id);
            updateState({
              user: data.user,
              session: data.session,
              profile,
              needsOnboarding: !profile,
              isLoading: false,
            });
          }
        }
      } catch (error) {
        console.error("Deep link handling error:", error);
      }
    },
    [fetchProfile, updateState, state.isInitialized]
  );

  // Auth methods
  const signUp = useCallback(
    async (email: string, password: string) => {
      try {
        updateState({ isLoading: true, error: null });

        const { error } = await supabase.auth.signUp({
          email: email.toLowerCase().trim(),
          password,
          options: {
            emailRedirectTo: Linking.createURL(""),
          },
        });

        if (error) throw error;

        updateState({ isLoading: false });
      } catch (error: any) {
        updateState({
          isLoading: false,
          error: { message: error.message, code: error.code || "SIGNUP_ERROR" },
        });
        throw error;
      }
    },
    [updateState]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        updateState({ isLoading: true, error: null });

        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.toLowerCase().trim(),
          password,
        });

        if (error) throw error;

        const profile = data.user ? await fetchProfile(data.user.id) : null;

        updateState({
          user: data.user,
          session: data.session,
          profile,
          needsOnboarding: !profile,
          isLoading: false,
        });
      } catch (error: any) {
        updateState({
          isLoading: false,
          error: { message: error.message, code: error.code || "SIGNIN_ERROR" },
        });
        throw error;
      }
    },
    [fetchProfile, updateState]
  );

  const signOut = useCallback(async () => {
    try {
      updateState({ isLoading: true, error: null });

      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      // Clear all React Query cache
      await queryClient.cancelQueries();
      queryClient.clear();

      setState({
        ...initialState,
        isInitialized: true,
        isLoading: false,
      });
    } catch (error: any) {
      updateState({
        isLoading: false,
        error: { message: error.message, code: error.code || "SIGNOUT_ERROR" },
      });
      throw error;
    }
  }, [updateState]);

  const completeOnboarding = useCallback(
    async (profileData: ProfileCreateData) => {
      if (!state.user) {
        throw new Error("No authenticated user");
      }

      try {
        updateState({ isLoading: true, error: null });

        const { data, error } = await supabase
          .from("profiles")
          .insert({
            id: state.user.id,
            ...profileData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) throw error;

        updateState({
          profile: data,
          needsOnboarding: false,
          isLoading: false,
        });

        // Invalidate profile query
        queryClient.invalidateQueries({ queryKey: ["profile", state.user.id] });
      } catch (error: any) {
        updateState({
          isLoading: false,
          error: {
            message: error.message,
            code: error.code || "ONBOARDING_ERROR",
          },
        });
        throw error;
      }
    },
    [state.user, updateState]
  );

  const updateProfile = useCallback(
    async (profileData: Partial<ProfileCreateData>) => {
      if (!state.user || !state.profile) {
        throw new Error("No authenticated user or profile");
      }

      try {
        updateState({ error: null });

        const { data, error } = await supabase
          .from("profiles")
          .update({
            ...profileData,
            updated_at: new Date().toISOString(),
          })
          .eq("id", state.user.id)
          .select()
          .single();

        if (error) throw error;

        updateState({
          profile: data,
        });

        // Invalidate profile query
        queryClient.invalidateQueries({ queryKey: ["profile", state.user.id] });
      } catch (error: any) {
        updateState({
          error: { message: error.message, code: error.code || "UPDATE_ERROR" },
        });
        throw error;
      }
    },
    [state.user, state.profile, updateState]
  );

  const refreshSession = useCallback(async () => {
    try {
      const { data, error } = await supabase.auth.refreshSession();
      if (error) throw error;

      if (data.session?.user) {
        const profile = await fetchProfile(data.session.user.id);
        updateState({
          session: data.session,
          user: data.user,
          profile,
          needsOnboarding: !profile,
        });
      }
    } catch (error: any) {
      console.error("Session refresh error:", error);
      updateState({
        error: { message: error.message, code: "REFRESH_ERROR" },
      });
    }
  }, [updateState, fetchProfile]);

  // Initialize auth on mount
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Handle deep links
  useEffect(() => {
    if (!state.isInitialized) return;

    let linkingSubscription: any;

    const handleInitialURL = async () => {
      try {
        const url = await Linking.getInitialURL();
        if (url) {
          handleDeepLink(url);
        }
      } catch (error) {
        console.error("Error getting initial URL:", error);
      }
    };

    handleInitialURL();

    linkingSubscription = Linking.addEventListener("url", (event) => {
      handleDeepLink(event.url);
    });

    return () => {
      linkingSubscription?.remove();
    };
  }, [state.isInitialized, handleDeepLink]);

  // Auth state change listener
  useEffect(() => {
    if (authListenerRef.current) {
      authListenerRef.current.unsubscribe();
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth event:", event);

      // Don't handle events until initialized
      if (!state.isInitialized) return;

      switch (event) {
        case "SIGNED_IN":
          if (session?.user) {
            const profile = await fetchProfile(session.user.id);
            updateState({
              user: session.user,
              session,
              profile,
              needsOnboarding: !profile,
              isLoading: false,
            });
            // Invalidate all queries when user signs in
            queryClient.invalidateQueries();
          }
          break;
        case "SIGNED_OUT":
          setState((prev) => ({
            ...initialState,
            isInitialized: prev.isInitialized,
          }));
          // Clear all queries when user signs out
          await queryClient.cancelQueries();
          queryClient.clear();
          break;
        case "TOKEN_REFRESHED":
          updateState({
            session,
            user: session?.user || null,
          });
          break;
      }
    });

    authListenerRef.current = subscription;

    return () => {
      subscription.unsubscribe();
    };
  }, [state.isInitialized, fetchProfile, updateState]);

  const value: AuthContextType = {
    ...state,
    signUp,
    signIn,
    signOut,
    completeOnboarding,
    updateProfile,
    refreshSession,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
