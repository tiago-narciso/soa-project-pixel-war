import {ConflictException, Injectable, Logger, UnauthorizedException} from "@nestjs/common";
import {UserEntity} from "./entities/user.entity";
import {DatabaseService} from "../database/database.service";
import {JwtModule, JwtService} from "@nestjs/jwt";
import {JwtPayload, LoginDto, RegisterDto} from "@pixel-war/contracts";
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly databaseService: DatabaseService,
        private readonly jwtService: JwtService
    ) {
    }


    async register(registerPayload: RegisterDto) {
        if (!this.databaseService.isDbConnected()) {
            this.logger.error("Cannot register while the database is not connected")
            return undefined
        }

        const existingRes = await this.databaseService.query(
            'SELECT id FROM users WHERE LOWER(username) = LOWER($1)',
            [registerPayload.username],
        );
        if (existingRes.rows.length > 0) {
            throw new ConflictException(`Username "${registerPayload.username}" is already taken`);
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(registerPayload.password, salt);
        const newUser: UserEntity = {
            id: 'user-' + Math.random().toString(36).substring(2, 9),
            username: registerPayload.username,
            hashedPassword: passwordHash,
            createdAt: new Date(),
        };

        await this.databaseService.query(
            'INSERT INTO users (id, username, hashed_password, created_at) VALUES ($1, $2, $3, $4)',
            [newUser.id, newUser.username, newUser.hashedPassword, newUser.createdAt],
        );

        const token = this.generateToken(newUser);
        return {
            message: 'User registered successfully',
            user: {id: newUser.id, username: newUser.username, createdAt: newUser.createdAt},
            access_token: token,
        };
    }

    async login(dto: LoginDto) {
        if (!this.databaseService.isDbConnected()) {
            this.logger.error("Cannot register while the database is not connected")
            return undefined
        }

        const res = await this.databaseService.query(
            'SELECT id, username, hashed_password, created_at FROM users WHERE LOWER(username) = LOWER($1)',
            [dto.username],
        );

        if (res.rows.length == 0) {
            throw new UnauthorizedException('Invalid username or password');
        }

        const row = res.rows[0];
        const user: UserEntity = {
            id: row.id,
            username: row.username,
            hashedPassword: row.hashed_password,
            createdAt: new Date(row.created_at),
        };

        const isMatch = await bcrypt.compare(dto.password, user.hashedPassword);
        if (!isMatch) {
            throw new UnauthorizedException('Invalid username or password');
        }

        const token = this.generateToken(user);
        return {
            message: 'Login successful',
            user: {id: user.id, username: user.username, createdAt: user.createdAt},
            access_token: token,
        };
    }


    async findById(id: string): Promise<UserEntity | undefined> {
        if (this.databaseService.isDbConnected()) {
            const res = await this.databaseService.query(
                'SELECT id, username, hashed_password, created_at FROM users WHERE id = $1',
                [id],
            );
            if (res.rows.length > 0) {
                const row = res.rows[0];
                return {
                    id: row.id,
                    username: row.username,
                    hashedPassword: row.hashed_password,
                    createdAt: new Date(row.created_at),
                };
            }
            return undefined;
        }
        this.logger.error("Find failed because database is not connected yet")
        return undefined
    }

    async validateTokenString(token: string) {
        try {
            const payload = this.jwtService.verify<JwtPayload>(token);
            const user = await this.findById(payload.id);
            if (!user) {
                return {valid: false, error: 'User not found'};
            }
            return {
                valid: true,
                user: {id: user.id, username: user.username},
            };
        } catch (err: any) {
            return {valid: false, error: err.message || 'Invalid token'};
        }
    }

    private generateToken(user: UserEntity): string {
        const payload: JwtPayload = {id: user.id, username: user.username};
        return this.jwtService.sign(payload);
    }

}