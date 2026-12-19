import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ApiError } from '../../core/models';

const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { mismatch: true } : null;
};

type FieldName = 'fullName' | 'email' | 'phone' | 'password' | 'confirmPassword' | 'terms';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css', '../auth-extra.css'],
})
export class Signup {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = this.fb.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s-]{7,15}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      terms: [false, Validators.requiredTrue],
    },
    { validators: passwordsMatch },
  );

  protected readonly error = signal('');
  protected readonly emailTaken = signal(false);
  protected readonly loading = signal(false);

  constructor() {
    // Clear the "email already exists" message as soon as the user edits the email.
    this.form.controls.email.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.emailTaken.set(false);
    });
  }

  protected invalid(name: FieldName): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.error.set('');
    this.loading.set(true);
    const { fullName, email, phone, password } = this.form.getRawValue();

    this.auth.register({ fullName, email, phone, password }).subscribe({
      // Success: go to the login page.
      next: () => this.router.navigate(['/login'], { queryParams: { registered: 1 } }),
      error: (err: unknown) => {
        if (err instanceof ApiError && err.status === 409) {
          this.emailTaken.set(true);
        } else {
          this.error.set(err instanceof ApiError ? err.message : 'Registration failed. Please try again.');
        }
        this.loading.set(false);
      },
    });
  }
}
