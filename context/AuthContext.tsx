import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import { AuthState, User, Provider, Scope, AuthContextValue } from '../types';

// --- Context Definition ---
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const initialState: AuthState = {
  isAuthenticated: false,
  user: undefined,
  token: undefined,
};

const DEFAULT_AVATARS: Record<Provider, string> = {
  google: "https://ui-avatars.com/api/?name=G&background=7F5AF0&color=fff&bold=true",
  github: "https://ui-avatars.com/api/?name=GH&background=2d333b&color=fff&bold=true",
  guest: "https://ui-avatars.com/api/?name=U&background=4a5568&color=fff&bold=true",
};

// --- Provider Component ---
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>(initialState);

  useEffect(() => {
    try {
      // Use localStorage for persistence across sessions
      const storedState = localStorage.getItem('authState');
      if (storedState) {
          const parsedState = JSON.parse(storedState);
          if(parsedState.isAuthenticated && parsedState.user) {
            setAuthState(parsedState);
          }
      }
    } catch (error) {
      console.error("Failed to load auth state from localStorage:", error);
      localStorage.removeItem('authState');
    }
  }, []);

  const saveState = (newState: AuthState) => {
    try {
      // Use localStorage for persistence
      localStorage.setItem('authState', JSON.stringify(newState));
      setAuthState(newState);
    } catch (error) {
      console.error("Failed to save auth state to localStorage:", error);
    }
  };

  const login = useCallback(async (provider: Provider) => {
    let scopes: Scope[];
    
    switch (provider) {
      case 'google':
        scopes = ['chat:read', 'chat:write', 'model:push'];
        break;
      case 'github':
        scopes = ['chat:read', 'chat:write', 'admin:metrics', 'admin:read'];
        break;
      case 'guest':
      default:
        scopes = ['chat:read'];
        break;
    }
    
    const user: User = {
      id: crypto.randomUUID(),
      name: provider === "guest" ? "Guest User" : provider === "google" ? "Google User" : "GitHub Dev",
      email: provider === "guest" ? undefined : `${provider}@example.com`,
      avatarUrl: DEFAULT_AVATARS[provider],
      provider,
      scopes,
    };

    // Simulate receiving a secure, opaque token from an OAuth2 provider
    const token = `sk-sim-${crypto.randomUUID()}`;

    const newState: AuthState = {
      isAuthenticated: true,
      user,
      token,
    };

    saveState(newState);
    console.log(`[Auth] Logged in as ${provider}. Scopes: ${scopes.join(', ')}`);
  }, []);

  const logout = useCallback(() => {
    // Clear from localStorage
    localStorage.removeItem('authState');
    setAuthState(initialState);
    console.log('[Auth] Logged out.');
  }, []);
  
  const hasScope = useCallback(
    (...required: Scope[]) => {
      const userScopes = authState.user?.scopes ?? [];
      return required.every((s) => userScopes.includes(s));
    },
    [authState.user]
  );

  const value = useMemo<AuthContextValue>(() => ({
    ...authState,
    scopes: authState.user?.scopes ?? [], // Keep for backward compatibility
    login,
    logout,
    hasScope
  }), [authState, login, logout, hasScope]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Custom Hook ---
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};