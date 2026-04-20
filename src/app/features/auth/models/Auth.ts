export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
}

export interface SignupResponse {
  user: {
    id: string;
    email: string;
    email_confirmed_at?: string | null;
    user_metadata?: Record<string, any>;
  };
  session: {
    access_token: string;
    expires_in: number;
    refresh_token?: string;
    token_type: string;
  } | null; // null when email confirmation is required
}

export interface EmailConfirmationState {
  email: string;
  requiresConfirmation: boolean;
  message: string;
}
