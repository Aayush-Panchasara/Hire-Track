import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Signup } from './signup';

describe('SignupComponent', () => {
  let component: Signup;
  let fixture: ComponentFixture<Signup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Signup],
    }).compileComponents();

    fixture = TestBed.createComponent(Signup);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize signup form with proper validators', () => {
    expect(component.signupForm.get('email')).toBeDefined();
    expect(component.signupForm.get('password')).toBeDefined();
    expect(component.signupForm.get('confirmPassword')).toBeDefined();
  });

  it('should invalidate form when required fields are empty', () => {
    expect(component.signupForm.invalid).toBeTruthy();
  });

  it('should validate email format', () => {
    const emailControl = component.signupForm.get('email');
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('pattern')).toBeTruthy();

    emailControl?.setValue('valid@email.com');
    expect(emailControl?.hasError('pattern')).toBeFalsy();
  });

  it('should validate password minimum length', () => {
    const passwordControl = component.signupForm.get('password');
    passwordControl?.setValue('short');
    expect(passwordControl?.hasError('minlength')).toBeTruthy();

    passwordControl?.setValue('validpassword123');
    expect(passwordControl?.hasError('minlength')).toBeFalsy();
  });
});
