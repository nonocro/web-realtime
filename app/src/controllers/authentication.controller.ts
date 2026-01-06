import { Controller, Post, Body, HttpStatus, Headers } from '@nestjs/common';
import { AuthenticationService } from '../services/authentification.service';

interface LoginRequest {
  username: string;
  password: string;
}

@Controller('auth')
export class AuthenticationController {
  constructor(private readonly authService: AuthenticationService) {}

  /**
   * POST /auth/login
   * Login endpoint - returns JWT token
   */
  @Post('login')
  async login(@Body() loginRequest: LoginRequest) {
    const { username, password } = loginRequest;

    if (!username || !password) {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: 'Username and password are required',
      };
    }

    const result = await this.authService.login(username, password);

    return {
      status: HttpStatus.OK,
      access_token: result.access_token,
      user: result.user,
    };
  }

  /**
   * POST /auth/validate
   * Validate JWT token
   */
  @Post('validate')
  validateToken(@Headers('authorization') authHeader: string) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        status: HttpStatus.UNAUTHORIZED,
      };
    }

    const token = authHeader.substring(7);

    try {
      this.authService.validateToken(token);

      return {
        status: HttpStatus.OK,
        valid: true,
      };
    } catch {
      return {
        status: HttpStatus.UNAUTHORIZED,
        valid: false,
      };
    }
  }
}
