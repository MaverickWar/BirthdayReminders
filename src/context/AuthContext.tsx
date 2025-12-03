"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from "firebase/auth";
import { getFirebaseApp } from "@/lib/firebaseClient";

export type AppUser = {
  uid: string;
  email: string;
  displayName?: string | null;
  photoURL?: string | null;
  phoneNumber?: string | null;
};

type AuthContextValue = {
  user: AppUser | null;
  authLoading: boolean;
  getToken: () => Promise<string | null>;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_USER: AppUser | null = process.env.NEXT_PUBLIC_DEMO_USER_ID
  ? {
      uid: process.env.NEXT_PUBLIC_DEMO_USER_ID,
      email: process.env.NEXT_PUBLIC_DEMO_USER_EMAIL ?? "demo@example.com",
      displayName: process.env.NEXT_PUBLIC_DEMO_USER_NAME ?? "Demo User",
      photoURL: null,
      phoneNumber: null,
    }
  : null;

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const firebaseApp = getFirebaseApp();

  useEffect(() => {
    if (!firebaseApp) {
      setUser(DEMO_USER);
      setAuthLoading(false);
      return;
    }

    const auth = getAuth(firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: User | null) => {
      if (!firebaseUser) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email ?? "",
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        phoneNumber: firebaseUser.phoneNumber,
      });
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseApp]);

  const signIn = useCallback(async () => {
    if (!firebaseApp) {
      setUser(DEMO_USER);
      return;
    }

    const auth = getAuth(firebaseApp);
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }, [firebaseApp]);

  const signOut = useCallback(async () => {
    if (!firebaseApp) {
      setUser(null);
      return;
    }

    const auth = getAuth(firebaseApp);
    await firebaseSignOut(auth);
  }, [firebaseApp]);

  const getToken = useCallback(async () => {
    if (!firebaseApp) {
      return DEMO_USER?.uid ?? null;
    }

    const auth = getAuth(firebaseApp);
    const currentUser = auth.currentUser;
    if (!currentUser) return null;
    return currentUser.getIdToken();
  }, [firebaseApp]);

  const value = useMemo(
    () => ({
      user,
      authLoading,
      signIn,
      signOut,
      getToken,
    }),
    [user, authLoading, signIn, signOut, getToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
