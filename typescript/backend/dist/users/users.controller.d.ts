import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { AuditService } from '../audit/audit.service';
declare class UpdateProfileDto {
    email?: string;
    name?: string;
}
declare class ChangePasswordDto {
    oldPassword: string;
    newPassword: string;
}
export declare class UsersController {
    private usersRepository;
    private auditService;
    constructor(usersRepository: Repository<User>, auditService: AuditService);
    getMe(req: any): Promise<User>;
    updateProfile(req: any, body: UpdateProfileDto): Promise<User>;
    changePassword(req: any, body: ChangePasswordDto): Promise<{
        message: string;
    }>;
    addTicket(req: any): Promise<User>;
}
export {};
//# sourceMappingURL=users.controller.d.ts.map