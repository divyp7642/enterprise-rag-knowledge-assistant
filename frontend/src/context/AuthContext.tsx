import {
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../api/auth";

import type {
  LoginCredentials,
  RegisterCredentials,
  RegisterResponse,
  UserProfile,
} from "../types/auth";

import { AuthContext } from "./auth-context";


interface AuthProviderProps {
  children: ReactNode;
}


export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<UserProfile | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);


  // Restore authentication on page refresh
  useEffect(() => {
    async function initializeAuth() {
      const token =
        sessionStorage.getItem("access_token");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const profile = await getCurrentUser();
        setUser(profile);
      } catch {
        sessionStorage.removeItem("access_token");
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    void initializeAuth();
  }, []);


  // Login
  async function login(
    credentials: LoginCredentials
  ): Promise<void> {
    const response = await loginUser(credentials);

    sessionStorage.setItem(
      "access_token",
      response.access_token
    );

    try {
      const profile = await getCurrentUser();
      setUser(profile);
    } catch (error) {
      sessionStorage.removeItem("access_token");
      setUser(null);
      throw error;
    }
  }


  // Register a new organization and user
  async function register(
    credentials: RegisterCredentials
  ): Promise<RegisterResponse> {
    return await registerUser(credentials);
  }


  // Logout
  function logout(): void {
    sessionStorage.removeItem("access_token");
    setUser(null);
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}