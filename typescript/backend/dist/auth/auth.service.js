"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("typeorm");
const typeorm_2 = require("@nestjs/typeorm");
const bcrypt = __importStar(require("bcrypt"));
const crypto = __importStar(require("crypto"));
const user_entity_1 = require("../entities/user.entity");
const password_rules_1 = require("../rules/password.rules");
const ticket_rules_1 = require("../rules/ticket.rules");
const audit_service_1 = require("../audit/audit.service");
let AuthService = class AuthService {
    constructor(usersRepository, jwtService, auditService) {
        this.usersRepository = usersRepository;
        this.jwtService = jwtService;
        this.auditService = auditService;
    }
    /**
     * Register new user
     */
    async register(name, email, password) {
        // Validate password
        const passwordError = password_rules_1.PasswordRules.validate(password);
        if (passwordError) {
            await this.auditService.logEvent('REGISTER', null, `failed - ${passwordError}`);
            throw new common_1.BadRequestException(passwordError);
        }
        // Check for duplicates
        const existingUser = await this.usersRepository.findOne({
            where: [{ name }, { email }],
        });
        if (existingUser) {
            await this.auditService.logEvent('REGISTER', null, `failed - duplicate username or email: ${email}`);
            throw new common_1.BadRequestException('Username or email already exists');
        }
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        // Create user
        const user = this.usersRepository.create({
            name,
            email,
            password: hashedPassword,
            tickets: 0, // No bonus on registration, must login first
            active: true,
        });
        const savedUser = await this.usersRepository.save(user);
        // Log success
        await this.auditService.logEvent('REGISTER', savedUser.id, `success - email: ${email}`);
        // Generate JWT
        const accessToken = this.jwtService.sign({ sub: savedUser.id, email: savedUser.email });
        return { user: savedUser, accessToken };
    }
    /**
     * Login by username or email
     */
    async login(nameOrEmail, password) {
        // Find user
        const user = await this.usersRepository.findOne({
            where: [{ name: nameOrEmail }, { email: nameOrEmail }],
        });
        if (!user) {
            await this.auditService.logEvent('LOGIN', null, `failed - user not found: ${nameOrEmail}`);
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            await this.auditService.logEvent('LOGIN', user.id, 'failed - wrong password');
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        // Award login bonus
        const bonusTickets = ticket_rules_1.TicketRules.awardLoginBonus(user);
        user.tickets += bonusTickets;
        // Save updated user
        await this.usersRepository.save(user);
        // Log login
        await this.auditService.logEvent('LOGIN', user.id, 'success');
        if (bonusTickets > 0) {
            await this.auditService.logEvent('LOGIN_BONUS', user.id, bonusTickets === 2
                ? `7-day streak! awarded 2 bonus tickets`
                : `daily login bonus: 1 ticket (streak: ${user.consecutiveLoginDays}/7)`);
        }
        // Generate JWT
        const accessToken = this.jwtService.sign({ sub: user.id, email: user.email });
        return { user, accessToken };
    }
    /**
     * Generate password reset code
     */
    async generateResetCode(email) {
        const user = await this.usersRepository.findOne({ where: { email } });
        if (!user) {
            throw new common_1.BadRequestException('Email not found');
        }
        // Generate 32-character cryptographically secure token
        const code = crypto.randomBytes(24).toString('base64').replace(/[/+=]/g, '').substring(0, 32);
        // Hash code with bcrypt (store hash, not plaintext)
        const hashedCode = await bcrypt.hash(code, 10);
        // Set expiry to 1 hour from now
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + 1);
        // Save to user
        user.resetCode = hashedCode;
        user.resetCodeExpiry = expiry;
        await this.usersRepository.save(user);
        // Return plain code (for email)
        return code;
    }
    /**
     * Validate reset code
     */
    async validateResetCode(email, code) {
        const user = await this.usersRepository.findOne({ where: { email } });
        if (!user || !user.resetCode) {
            return false;
        }
        // Check expiry
        if (user.resetCodeExpiry && user.resetCodeExpiry < new Date()) {
            return false;
        }
        // Verify code against hash
        const isValid = await bcrypt.compare(code, user.resetCode);
        return isValid;
    }
    /**
     * Reset password with valid code
     */
    async resetPassword(email, code, newPassword) {
        const isValid = await this.validateResetCode(email, code);
        if (!isValid) {
            await this.auditService.logEvent('PASSWORD_RESET', null, `failed - invalid reset code: ${email}`);
            throw new common_1.BadRequestException('Invalid or expired reset code');
        }
        // Validate new password
        const passwordError = password_rules_1.PasswordRules.validate(newPassword);
        if (passwordError) {
            throw new common_1.BadRequestException(passwordError);
        }
        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        // Update user
        const user = await this.usersRepository.findOne({ where: { email } });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        user.password = hashedPassword;
        user.resetCode = null; // One-time use!
        user.resetCodeExpiry = null;
        await this.usersRepository.save(user);
        // Log success
        await this.auditService.logEvent('PASSWORD_RESET', user.id, 'success');
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_1.Repository,
        jwt_1.JwtService,
        audit_service_1.AuditService])
], AuthService);
//# sourceMappingURL=auth.service.js.map