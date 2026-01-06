import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
import { User } from '../models/user';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class AuthenticationService {
  constructor(
    private jwtService: JwtService,
    private userRepository: UserRepository,
  ) {}

  /**
   * Authenticate user and return JWT token
   */
  async login(
    username: string,
    password: string,
  ): Promise<{ access_token: string; user: Omit<User, 'passwordHash'> }> {
    const user = await this.userRepository.findByUsername(username);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { sub: user.id, username: user.username, role: user.role };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    };
  }

  /**
   * Validate JWT token and return decoded payload
   */
  validateToken(token: string): Record<string, any> {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  /**
   * Get user by username
   */
  async getUserByUsername(
    username: string,
  ): Promise<Omit<User, 'passwordHash'> | null> {
    const user = await this.userRepository.findByUsername(username);
    if (!user) return null;

    return {
      id: user.id,
      username: user.username,
      role: user.role,
    };
  }

  /**
   * Get all users (without passwords)
   */
  async getAllUsers(): Promise<Omit<User, 'passwordHash'>[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => ({
      id: user.id,
      username: user.username,
      role: user.role,
    }));
  }
}
