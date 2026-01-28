import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from '../users/dto/create-user.dto';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: Partial<UsersService>;
  let jwtService: Partial<JwtService>;

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('mock_token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('should hash the password before creating user', async () => {
      const createUserDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test',
      };

      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
      (usersService.create as jest.Mock).mockImplementation((dto) => {
        return Promise.resolve({ ...dto, id: 'user_id' });
      });

      const result = await authService.register(createUserDto);

      expect(usersService.create).toHaveBeenCalled();
      const calledDto = (usersService.create as jest.Mock<any, [CreateUserDto]>)
        .mock.calls[0][0];
      expect(calledDto.password).not.toBe('password123');
      expect(await bcrypt.compare('password123', calledDto.password!)).toBe(
        true,
      );
      expect(result.token).toBe('mock_token');
      expect(result.user.password).toBe('');
    });
  });

  describe('login', () => {
    it('should return token if credentials are valid', async () => {
      const loginDto = { email: 'test@example.com', password: 'password123' };
      const hashedPassword = await bcrypt.hash('password123', 10);
      const user = {
        id: 'user_id',
        email: 'test@example.com',
        password: hashedPassword,
      };

      (usersService.findByEmail as jest.Mock).mockResolvedValue(user);

      const result = await authService.login(loginDto);

      expect(result.token).toBe('mock_token');
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      const loginDto = { email: 'test@example.com', password: 'wrongpassword' };
      const hashedPassword = await bcrypt.hash('password123', 10);
      const user = {
        id: 'user_id',
        email: 'test@example.com',
        password: hashedPassword,
      };

      (usersService.findByEmail as jest.Mock).mockResolvedValue(user);

      await expect(authService.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
