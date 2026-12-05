import React, { createContext, useCallback, useContext, useState } from 'react';
import { login as apiLogin, signup as apiSignup } from '../lib/api';

const TOKEN_KEY = 'access_token';
const EMAIL_KEY = 'user_email';

interface AuthContextValue {
  token: string | null;
  userEmail: string | null;
  isAuthenticated: boolean;
  loginUser: (email: string, password: string) => Promise<void>;
  signupUser: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY)
  );
  const [userEmail, setUserEmail] = useState<string | null>(() =>
    localStorage.getItem(EMAIL_KEY)
  );

  const persistAuth = useCallback((accessToken: string, email: string) => {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(EMAIL_KEY, email);
    setToken(accessToken);
    setUserEmail(email);
  }, []);

  const loginUser = useCallback(
    async (email: string, password: string) => {
      const res = await apiLogin(email, password);
      persistAuth(res.access_token, res.user_email);
    },
    [persistAuth]
  );

  const signupUser = useCallback(
    async (email: string, password: string) => {
      const res = await apiSignup(email, password);
      persistAuth(res.access_token, res.user_email);
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setToken(null);
    setUserEmail(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        userEmail,
        isAuthenticated: Boolean(token),
        loginUser,
        signupUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
