import {Body, Controller, Get, HttpStatus, Inject, Param, Post, Res} from '@nestjs/common';
import type { Response } from 'express';
import {PixelService} from "./pixel.service";
import {GetPixelsResponseDto, PixelDto, AddPixelResponseDto, PositionDto} from "@pixel-war/contracts";
import {hasSetupResponse, SetupResponse} from "../exceptions/setupResponse";
import {NODE_ID} from "../node-config/node-config.module";

@Controller("api/pixels")
export class PixelController {
  constructor(
      private readonly appService: PixelService,
      @Inject(NODE_ID) private readonly nodeId: string,
  ) {}

  @Get()
  async getPixels(): Promise<GetPixelsResponseDto> {
    return await this.appService.getPixels()
  }

  @Post()
  async addPixel(
      @Body() pixel: PixelDto,
      @Res({ passthrough: true }) res: Response
  ): Promise<AddPixelResponseDto> {
    try {
      return this.appService.addPixel(pixel, "hello")
    } catch (err: any) {
      if (hasSetupResponse(err)) {
        err.setupResponse(res, this.nodeId)
      }
    }
  }

  @Get(":x/:y")
  async getPixel(@Param() position: PositionDto): Promise<PixelDto> {
    return this.appService.getPixel(position);
  }
}
