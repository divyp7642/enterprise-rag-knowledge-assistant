import { createContext } from "react";

import type {
  LoginCredentials,
  RegisterCredentials,
  RegisterResponse,
  UserProfile,
} from "../types/auth";


export interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (
    credentials: LoginCredentials
  ) => Promise<void>;

  register: (
    credentials: RegisterCredentials
  ) => Promise<RegisterResponse>;

  logout: () => void;
}


export const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );