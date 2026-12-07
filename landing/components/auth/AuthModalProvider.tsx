"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  Suspense,
  type ReactNode,
} from "react";
import AuthModal from "./AuthModal";

export type AuthModalMode = "signin" | "register";

type AuthModalContextValue = {
  activeMode: AuthModalMode | null;
  openAuthModal: (mode: AuthModalMode) => void;
  closeAuthModal: () => void;
};

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function useAuthModal() {
  const context = useContext(AuthModalContext);

  if (!context) {
    throw new Error("useAuthModal must be used within AuthModalProvider.");
  }

  return context;
}

export default function AuthModalProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [activeMode, setActiveMode] = useState<AuthModalMode | null>(null);

  useEffect(() => {
    if (!activeMode) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveMode(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [activeMode]);

  const value = useMemo<AuthModalContextValue>(
    () => ({
      activeMode,
      openAuthModal: (mode) => setActiveMode(mode),
      closeAuthModal: () => setActiveMode(null),
    }),
    [activeMode],
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <AuthModal
          mode={activeMode}
          onClose={() => setActiveMode(null)}
          onChangeMode={(mode) => setActiveMode(mode)}
        />
      </Suspense>
    </AuthModalContext.Provider>
  );
}
