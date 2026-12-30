import {Body, Controller, Get, HttpStatus, Inject, Param, Post, Req, Res, UseGuards} from '@nestjs/common';
import type {Response} from 'express';
import {PixelService} from "./pixel.service";
import {
    GetPixelsResponseDto,
    PixelDto,
    AddPixelResponseDto,
    PositionDto,
    hasSetupResponse,
    JwtPayload
} from "@pixel-war/contracts";
import {NODE_ID} from "../node-config/node-config.module";
import {JwtAuthGuard} from "../auth/jwt-auth.guard";

@Controller("pixels")
export class PixelController {
    constructor(
        private readonly appService: PixelService,
        @Inject(NODE_ID) private readonly nodeId: string,
    ) {
    }

    @Get()
    async getPixels(): Promise<GetPixelsResponseDto> {
        return await this.appService.getPixels()
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async addPixel(
        @Body() pixel: PixelDto,
        @Res({passthrough: true}) res: Response,
        @Req() req: Request & { user: JwtPayload }
    ): Promise<AddPixelResponseDto> {
        try {
            return await this.appService.addPixel(pixel, req.user.id)
        } catch (err: any) {
            if (hasSetupResponse(err)) {
                err.setupResponse(res, {nodeId: this.nodeId})
            } else {
                throw err
            }
        }
    }

    @Get(":x/:y")
    async getPixel(@Param() position: PositionDto): Promise<PixelDto> {
        return this.appService.getPixel(position);
    }
}
