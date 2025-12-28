import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { UsersService } from '../users/users.service';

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
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload) throw new UnauthorizedException('Invalid Google Token');
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid Google Token');
    }
  }

  async googleLogin(token: string) {
    const googlePayload = await this.verifyGoogleToken(token);
    const email = googlePayload.email;
    
    if (!email) throw new UnauthorizedException('Email not found in Google Token');

    const user = await this.usersService.findByEmail(email);

    if (user) {
      const payload = { email: user.email, sub: user.id };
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

  async register(createUserDto: any) {
      const user = await this.usersService.create(createUserDto);
      const payload = { email: user.email, sub: user.id };
      return {
        token: this.jwtService.sign(payload),
        user,
      };
  }
}
