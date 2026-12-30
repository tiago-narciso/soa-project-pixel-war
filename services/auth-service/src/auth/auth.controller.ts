import {ApiOperation, ApiResponse, ApiTags} from "@nestjs/swagger";
import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    NotFoundException,
    Param,
    Post, Req,
    Res, UnauthorizedException,
    UseGuards
} from "@nestjs/common";
import {AuthService} from "./auth.service";
import {JwtPayload, LoginDto, RegisterDto} from "@pixel-war/contracts";
import type { Request, Response } from 'express';
import {tokenFromCookie} from "@pixel-war/contracts";

@ApiTags('Auth Service')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {
    }

    @Post('register')
    @ApiOperation({summary: 'Register a new user account'})
    @ApiResponse({status: 201, description: 'User successfully registered'})
    @ApiResponse({status: 409, description: 'Username already taken'})
    async register(
        @Body() dto: RegisterDto,
        @Res({passthrough: true}) res: Response
    ) {
        const response = await this.authService.register(dto);
        res.cookie('access_token', response.access_token, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
            maxAge: 60 * 60 * 1000,
        });
        return response.user
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({summary: 'Authenticate user credentials and return JWT token'})
    @ApiResponse({status: 200, description: 'Login successful'})
    @ApiResponse({status: 401, description: 'Invalid username or password'})
    async login(
        @Body() dto: LoginDto,
        @Res({passthrough: true}) res: Response
    ) {
        const response = await this.authService.login(dto);
        res.cookie('access_token', response.access_token, {
            httpOnly: true,
            sameSite: 'strict',
            secure: true,
            maxAge: 60 * 60 * 1000,
        });
        return response.user
    }



    @Get('users/:id')
    @ApiOperation({summary: 'Retrieve public user metadata by ID (inter-service endpoint)'})
    @ApiResponse({status: 200, description: 'User metadata found'})
    @ApiResponse({status: 404, description: 'User not found'})
    async getUserMetadata(@Param('id') id: string) {
        const user = await this.authService.findById(id);
        if (!user) {
            throw new NotFoundException(`User with ID "${id}" not found`);
        }
        return {
            id: user.id,
            username: user.username,
            createdAt: user.createdAt,
        };
    }

    @Get("/me")
    @ApiOperation({summary: 'Get its own user id and username with its token'})
    @ApiResponse({status: 200, description: 'User infos'})
    @ApiResponse({status: 401, description: 'No token or invalid one'})
    async me(@Req() req: Request): Promise<JwtPayload> {
        const result = await this.authService.validateTokenString(tokenFromCookie(req.headers.cookie))

        if (result.valid) {
            return result.user
        }
        throw new UnauthorizedException("The token is not valid")
    }
}
