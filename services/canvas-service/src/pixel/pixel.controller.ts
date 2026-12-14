import {Body, Controller, Get, Param, Post} from '@nestjs/common';
import {PixelService} from "./pixel.service";
import {GetPixelsResponseDto, PixelDto, AddPixelResponseDto, PositionDto} from "@pixel-war/contracts";

@Controller("api/pixels")
export class PixelController {
  constructor(private readonly appService: PixelService) {}

  @Get()
  async getPixels(): Promise<GetPixelsResponseDto> {
    return await this.appService.getPixels()
  }

  @Post()
  async addPixel(@Body() pixel: PixelDto): Promise<AddPixelResponseDto> {
    return this.appService.addPixel(pixel, "hello")
  }

  @Get(":x/:y")
  async getPixel(@Param() position: PositionDto): Promise<PixelDto> {
    return this.appService.getPixel(position);
  }
}
