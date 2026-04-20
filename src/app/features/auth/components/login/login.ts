import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth-service';

import { Router, RouterLink } from '@angular/router';
import { LoginRequest } from '../../models/Auth';
import { MessageService } from '../../../../shared/services/message-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  loginForm!: FormGroup;
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  private destrioyRef = inject(DestroyRef);
  loading = signal<boolean>(false);

  ngOnInit(): void {
    this.initializeLoginForm();
  }

  initializeLoginForm() {
    this.loginForm = new FormGroup({
      email: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
      ]),
      password: new FormControl('', [Validators.required, Validators.minLength(8)]),
    });
  }

  onSubmit() {
    this.loading.set(true);
    const credentials: LoginRequest = {
      email: this.loginForm.value['email'],
      password: this.loginForm.value['password'],
    };
    if (credentials.email === '') {
      this.messageService.showError('Email is missing');
      this.loading.set(false);
      return;
    }
    if (credentials.password === '') {
      this.messageService.showError('Password is missing');
      this.loading.set(false);
      return;
    }

    this.authService
      .login(credentials.email, credentials.password)
      .pipe(takeUntilDestroyed(this.destrioyRef))
      .subscribe({
        next: (res) => {
          this.messageService.showSuccess('Login successful');
          this.router.navigate(['/dashboard']);
          this.loading.set(false);
        },
        error: (err) => {
          // console.log(err);
          this.messageService.showError(err.error.msg || 'Something went wrong try again later');
          this.loading.set(false);
        },
      });
  }
  patchValue() {
    this.loginForm.patchValue({
      email: 'aayush.panchasara@gmail.com',
      password: '123456789',
    });
  }
}
