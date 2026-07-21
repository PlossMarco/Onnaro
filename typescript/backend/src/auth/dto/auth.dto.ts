import { IsEmail, IsString, MinLength, Matches, IsOptional } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
    { message: 'Password must contain uppercase, lowercase, digit, and special char' }
  )
  password: string;

  @IsOptional()
  @IsString()
  referralCode?: string; // Optional: referral code from invite link

  @IsOptional()
  @IsString()
  recaptchaToken?: string; // reCAPTCHA v3 token for bot verification
}

export class LoginDto {
  @IsString()
  nameOrEmail: string;

  @IsString()
  password: string;
}

export class ResetCodeDto {
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @IsEmail()
  email: string;

  @IsString()
  code: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
    { message: 'Password must contain uppercase, lowercase, digit, and special char' }
  )
  newPassword: string;
}

export class ChangePasswordDto {
  @IsString()
  oldPassword: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
    { message: 'Password must contain uppercase, lowercase, digit, and special char' }
  )
  newPassword: string;
}
