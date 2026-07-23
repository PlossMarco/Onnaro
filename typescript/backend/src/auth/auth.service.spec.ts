import * as bcrypt from 'bcrypt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuditService } from '../audit/audit.service';
import { User } from '../entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  let mockUsersRepository: any;
  let mockJwtService: any;
  let mockAuditService: any;

  beforeEach(async () => {
    mockUsersRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    mockJwtService = {
      sign: jest.fn(),
    };

    mockAuditService = {
      logEvent: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUsersRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: AuditService,
          useValue: mockAuditService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const user = { id: 1, name: 'test', email: 'test@example.com', password: 'HashedPass123!' };
      mockUsersRepository.findOne.mockResolvedValue(null);
      mockUsersRepository.create.mockReturnValue(user);
      mockUsersRepository.save.mockResolvedValue(user);
      mockJwtService.sign.mockReturnValue('token');

      const result = await service.register('test', 'test@example.com', 'TestPass123!');

      expect(result.user).toEqual(user);
      expect(result.accessToken).toBe('token');
      expect(mockAuditService.logEvent).toHaveBeenCalledWith(
        'REGISTER',
        user.id,
        expect.stringContaining('success'),
      );
    });

    it('should reject weak password', async () => {
      await expect(
        service.register('test', 'test@example.com', 'weak'),
      ).rejects.toThrow();
    });

    it('should prevent duplicate usernames', async () => {
      mockUsersRepository.findOne.mockResolvedValue({
        id: 1,
        name: 'test',
      });

      await expect(
        service.register('test', 'test2@example.com', 'TestPass123!'),
      ).rejects.toThrow();
    });
  });

  describe('login', () => {
    it('should login successfully', async () => {
      // Has to be a real hash — the service runs bcrypt.compare against it,
      // and the placeholder that stood here made this test fail from the day
      // it was written.
      const user = {
        id: 1,
        name: 'test',
        password: await bcrypt.hash('TestPass123!', 10),
      };
      mockUsersRepository.findOne.mockResolvedValue(user);
      mockUsersRepository.save.mockResolvedValue(user);
      mockJwtService.sign.mockReturnValue('token');

      const result = await service.login('test', 'TestPass123!');

      expect(result.user).toBeDefined();
      expect(result.accessToken).toBe('token');
    });

    it('should reject non-existent user', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      await expect(
        service.login('nonexistent', 'TestPass123!'),
      ).rejects.toThrow();
    });
  });
});
