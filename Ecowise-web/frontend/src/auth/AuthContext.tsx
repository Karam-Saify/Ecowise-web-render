import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { useNavigate } from "react-router-dom";
import { clearSession, getSessionMeta, isSessionValid } from "../lib/session";

export type AuthUser = ReturnType<typeof getSessionMeta>;

type AuthState = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser;
};

type AuthContextValue = AuthState & {
  refresh: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readAuthState(): AuthState {
  const valid = isSessionValid();
  return {
    isAuthenticated: valid,
    isLoading: false,
    user: getSessionMeta()
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [state, setState] = useState<AuthState>(() => readAuthState());

  const refresh = useCallback(() => {
    setState(readAuthState());
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setState({
      isAuthenticated: false,
      isLoading: false,
      user: getSessionMeta()
    });
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      logout();
      navigate("/login?session=expired", { replace: true });
    };
    window.addEventListener("ecowise:auth-unauthorized", onUnauthorized);
    return () => window.removeEventListener("ecowise:auth-unauthorized", onUnauthorized);
  }, [navigate, logout]);

  useEffect(() => {
    const onFocus = () => refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      refresh,
      logout
    }),
    [state, refresh, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
