import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { trackEvent } from "../analytics/pendo";
import { authApi, type Account, type User } from "../api/auth";
import { clearSession, readSession, saveSession } from "./session";

interface AuthState {
  user: User | null;
  account: Account | null;
  /** Signs in. `redirectPath` is where the app goes next, for analytics only. */
  signIn: (email: string, password: string, redirectPath?: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Replaces the signed-in user's details, after they edit their profile. */
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthState | null>(null);

/** Holds the signed-in user and their account (company), and signs in and out against the Tripwise API. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readSession);

  // Registers the signed-in user and their company with Pendo after sign-in, when a stored
  // session is restored on load, and again when the user edits their profile.
  const user = session?.user;
  const account = session?.account;
  useEffect(() => {
    if (!user || !account) return;
    pendo.identify({
      visitor: {
        id: user.id,
        email: user.email,
        full_name: user.name,
        role: user.role,
        accountId: user.accountId,
      },
      account: {
        id: account.id,
        name: account.name,
        plan: account.plan,
      },
    });
  }, [user, account]);

  const signIn = useCallback(async (email: string, password: string, redirectPath = "") => {
    const signedIn = await authApi.signIn(email, password);
    saveSession(signedIn);
    setSession(signedIn);
    // The sign-in succeeded and the session is saved. The Pendo agent attaches the visitor and account.
    trackEvent("sign_in_completed", {
      userRole: signedIn.user.role,
      accountPlan: signedIn.account.plan,
      redirectPath,
    });
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.signOut();
    } finally {
      clearSession();
      setSession(null);
      // Start a fresh anonymous Pendo visitor, so the next person isn't tracked as this user.
      // Optional call: the install snippet doesn't stub clearSession, so skip it if the agent hasn't loaded.
      pendo.clearSession?.();
    }
  }, []);

  const updateUser = useCallback((user: User) => {
    setSession((current) => {
      if (!current) return current;
      const updated = { ...current, user };
      saveSession(updated);
      return updated;
    });
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user: session?.user ?? null,
      account: session?.account ?? null,
      signIn,
      signOut,
      updateUser,
    }),
    [session, signIn, signOut, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return auth;
}
