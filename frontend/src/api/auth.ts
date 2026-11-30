import api from "./client";

import type {
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
  RegisterResponse,
  UserProfile,
} from "../types/auth";


// Register a new organization and user
export async function registerUser(
  credentials: RegisterCredentials
): Promise<RegisterResponse> {
  const response = await api.post<RegisterResponse>(
    "/auth/register",
    credentials
  );

  return response.data;
}


// Authenticate an existing user
export async function loginUser(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
}


// Retrieve the authenticated user's profile
export async function getCurrentUser(): Promise<UserProfile> {
  const response = await api.get<UserProfile>(
    "/auth/me"
  );

  return response.data;
}