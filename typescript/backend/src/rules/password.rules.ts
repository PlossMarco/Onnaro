/**
 * Password Validation Rules (OWASP Compliant)
 * - 8+ characters
 * - 1+ uppercase
 * - 1+ lowercase
 * - 1+ digit
 * - 1+ special character (!@#$%^&*)
 */
export class PasswordRules {
  static validate(password: string): string | null {
    if (!password || password.length < 8) {
      return 'Password must be at least 8 characters long';
    }

    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter';
    }

    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter';
    }

    if (!/\d/.test(password)) {
      return 'Password must contain at least one digit';
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return 'Password must contain at least one special character (!@#$%^&*)';
    }

    return null; // Valid
  }
}
