import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth-service';
import { Router, RouterLink } from '@angular/router';
import { SignupRequest } from '../../models/Auth';
import { MessageService } from '../../../../shared/services/message-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup implements OnInit {
  signupForm!: FormGroup;
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  loading = signal<boolean>(false);
  showConfirmationMessage = signal<boolean>(false);
  confirmationEmail = signal<string>('');

  ngOnInit(): void {
    this.initializeSignupForm();
  }

  initializeSignupForm() {
    this.signupForm = new FormGroup({
      email: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
      ]),
      password: new FormControl('', [Validators.required, Validators.minLength(8)]),
      confirmPassword: new FormControl('', [Validators.required]),
    });
  }

  onSubmit() {
    if (this.signupForm.invalid) {
      this.messageService.showError('Please fill in all required fields correctly');
      return;
    }

    if (this.signupForm.value['password'] !== this.signupForm.value['confirmPassword']) {
      this.messageService.showError('Passwords do not match');
      return;
    }

    this.loading.set(true);

    const signupData: SignupRequest = {
      email: this.signupForm.value['email'],
      password: this.signupForm.value['password'],
    };

    this.authService
      .signup(signupData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: any) => {
          this.loading.set(false);

          // Check if email confirmation is required
          const confirmationState = this.authService.getEmailConfirmationState();
          if (confirmationState.requiresConfirmation) {
            // Email confirmation required
            this.confirmationEmail.set(confirmationState.email);
            this.showConfirmationMessage.set(true);
            this.signupForm.disable();
            this.messageService.showInfo(confirmationState.message);
          } else {
            // No confirmation required - can login immediately
            this.messageService.showSuccess('Signup successful! Redirecting to login...');
            setTimeout(() => {
              this.router.navigate(['/login']);
            }, 2000);
          }
        },
        error: (error: any) => {
          this.loading.set(false);
          console.error('Signup error:', error);

          // Handle specific error cases
          let errorMessage = 'Signup failed. Please try again.';

          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.error?.error_description) {
            errorMessage = error.error.error_description;
          }

          // Check for email already exists errors
          if (
            errorMessage.toLowerCase().includes('user already registered') ||
            errorMessage.toLowerCase().includes('email already exists') ||
            errorMessage.toLowerCase().includes('already registered') ||
            error.status === 422 // Unprocessable Entity - often used for email conflicts
          ) {
            errorMessage =
              'Email already registered. Please use a different email or try logging in with your existing account.';
          }

          this.messageService.showError(errorMessage);
        },
      });
  }

  /**
   * After confirming email, allow user to go to login
   */
  goToLogin() {
    this.authService.clearEmailConfirmationState();
    this.router.navigate(['/login']);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.signupForm.get(fieldName);
    if (!control || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    if (control.errors['minlength']) {
      return `${this.getFieldLabel(fieldName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
    }
    if (control.errors['pattern']) {
      return 'Please enter a valid email address';
    }

    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
    };
    return labels[fieldName] || fieldName;
  }
}
