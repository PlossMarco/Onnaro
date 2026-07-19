import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, ResetCodeDto, ResetPasswordDto } from './dto/auth.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(body: RegisterDto): Promise<{
        user: import("../entities/user.entity").User;
        accessToken: string;
    }>;
    login(body: LoginDto): Promise<{
        user: import("../entities/user.entity").User;
        accessToken: string;
    }>;
    generateResetCode(body: ResetCodeDto): Promise<{
        code: string;
    }>;
    resetPassword(body: ResetPasswordDto): Promise<{
        message: string;
    }>;
}
//# sourceMappingURL=auth.controller.d.ts.map