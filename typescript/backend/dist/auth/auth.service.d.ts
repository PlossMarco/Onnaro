import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { AuditService } from '../audit/audit.service';
export declare class AuthService {
    private usersRepository;
    private jwtService;
    private auditService;
    constructor(usersRepository: Repository<User>, jwtService: JwtService, auditService: AuditService);
    /**
     * Register new user
     */
    register(name: string, email: string, password: string): Promise<{
        user: User;
        accessToken: string;
    }>;
    /**
     * Login by username or email
     */
    login(nameOrEmail: string, password: string): Promise<{
        user: User;
        accessToken: string;
    }>;
    /**
     * Generate password reset code
     */
    generateResetCode(email: string): Promise<string>;
    /**
     * Validate reset code
     */
    validateResetCode(email: string, code: string): Promise<boolean>;
    /**
     * Reset password with valid code
     */
    resetPassword(email: string, code: string, newPassword: string): Promise<void>;
}
//# sourceMappingURL=auth.service.d.ts.map