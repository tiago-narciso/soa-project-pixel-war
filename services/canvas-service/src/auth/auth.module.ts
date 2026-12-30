import {JWT_SECRET, JwtStrategy} from "./jwt.strategy";
import {PassportModule} from "@nestjs/passport";
import {Module} from "@nestjs/common";
import {JwtModule} from "@nestjs/jwt";

@Module({
    imports: [PassportModule, JwtModule.register({ secret: JWT_SECRET })],
    providers: [JwtStrategy],
    exports: [JwtModule],
})
export class AuthModule {}