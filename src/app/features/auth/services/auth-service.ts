import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { tap, catchError } from 'rxjs';
import { SignupRequest, SignupResponse, EmailConfirmationState } from '../models/Auth';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.SUPABASEURL}/auth/v1`;

  login(email: string, password: string) {
    return this.http
      .post(`${this.baseUrl}/token?grant_type=password`, { email, password })
      .pipe(tap((res: any) => this.storeToken(res.access_token, res.expires_in, res.user.id)));
  }

  /**
   * Sign up a new user
   * Creates user in Supabase Auth
   * If email confirmation is enabled, user must verify email before login
   * @param signupData - Email and password for new user
   */
  signup(signupData: SignupRequest) {
    return this.http
      .post<SignupResponse>(`${this.baseUrl}/signup`, {
        email: signupData.email,
        password: signupData.password,
      })
      .pipe(
        tap((res: SignupResponse) => {
          // Check if email confirmation is required
          if (res.session === null) {
            // Email confirmation required - store email for reference
            localStorage.setItem('pending_email_confirmation', signupData.email);
            localStorage.setItem('signup_user_id', res.user.id);
          }
          // else {
          //   // Session available - user can login immediately (rare case)
          //   this.storeToken(res.session.access_token, res.session.expires_in, res.user.id);
          // }
        }),
        catchError((error) => {
          console.error('Signup error:', error);
          return throwError(() => error);
        }),
      );
  }

  /**
   * Check if email confirmation is required for the user
   * @returns EmailConfirmationState indicating if confirmation is needed
   */
  getEmailConfirmationState(): EmailConfirmationState {
    const pendingEmail = localStorage.getItem('pending_email_confirmation');

    if (pendingEmail) {
      return {
        email: pendingEmail,
        requiresConfirmation: true,
        message: `A confirmation email has been sent to ${pendingEmail}. Please check your inbox and click the confirmation link to activate your account.`,
      };
    }

    return {
      email: '',
      requiresConfirmation: false,
      message: '',
    };
  }

  /**
   * Clear email confirmation state after user confirms
   */
  clearEmailConfirmationState() {
    localStorage.removeItem('pending_email_confirmation');
    localStorage.removeItem('signup_user_id');
  }

  storeToken(token: string, expires_in: number, userId?: string) {
    localStorage.setItem('access_token', token);
    localStorage.setItem('expires_in', JSON.stringify(expires_in));
    localStorage.setItem('login_time', new Date().getTime().toString());
    if (userId) {
      localStorage.setItem('user_id', userId);
    }
  }

  /**
   * Get the authenticated user's ID from localStorage
   * This is used for RLS policy compliance when inserting/updating jobs
   */
  getUserId(): string | null {
    return localStorage.getItem('user_id');
  }

  clearToken() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('expires_in');
    localStorage.removeItem('login_time');
    localStorage.removeItem('user_id');
  }

  isTokenExpired(): boolean {
    const loginTime = Number(localStorage.getItem('login_time'));
    const expiresIn = Number(localStorage.getItem('expires_in')) * 1000;

    const validity: boolean = new Date().getTime() > loginTime + expiresIn;

    if (validity) {
      this.logout();
    }
    return validity;
  }

  logout() {
    this.clearToken();
  }
}
