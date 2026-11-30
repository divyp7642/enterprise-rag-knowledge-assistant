export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  organization_name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface RegisterResponse {
  user_id: number;
  organization_id: number;
  email: string;
  organization_name: string;
  message: string;
}

export interface UserProfile {
  user_id: number;
  email: string;
  organization_id: number;
}