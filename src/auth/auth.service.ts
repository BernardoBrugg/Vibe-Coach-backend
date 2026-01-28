import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { UsersService } from '../users/users.service';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {
    this.googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }

  async verifyGoogleToken(token: string) {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: token,
        audience: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload) throw new UnauthorizedException('Invalid Google Token');
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid Google Token');
    }
  }

  async googleLogin(token: string) {
    const googlePayload = await this.verifyGoogleToken(token);
    const email = googlePayload.email;

    if (!email)
      throw new UnauthorizedException('Email not found in Google Token');

    const user = await this.usersService.findByEmail(email);

    if (user) {
      const payload: JwtPayload = { email: user.email, sub: user.id };
      return {
        token: this.jwtService.sign(payload),
        user,
        isNewUser: false,
      };
    } else {
      return {
        token: null,
        email: email,
        name: googlePayload.name,
        picture: googlePayload.picture,
        isNewUser: true,
      };
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.password) {
      throw new UnauthorizedException('Invalid credentials (no password set)');
    }

    const isMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = { email: user.email, sub: user.id };
    return {
      token: this.jwtService.sign(payload),
      user: { ...user, password: '' },
    };
  }

  async register(createUserDto: CreateUserDto) {
    const userExists = await this.usersService.findByEmail(createUserDto.email);
    if (userExists) {
      throw new UnauthorizedException('User already exists');
    }

    if (createUserDto.password) {
      const salt = await bcrypt.genSalt();
      createUserDto.password = await bcrypt.hash(createUserDto.password, salt);
    }

    const user = await this.usersService.create(createUserDto);
    const payload: JwtPayload = { email: user.email, sub: user.id };
    return {
      token: this.jwtService.sign(payload),
      user: { ...user, password: '' },
    };
  }
}
