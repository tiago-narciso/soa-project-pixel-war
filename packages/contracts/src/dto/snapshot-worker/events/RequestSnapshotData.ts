import {PixelDto} from "../../canvas-service/pixel/dto/pixel.dto";

export interface RequestSnapshotData {
    requestedAt: Date
    size: number
    pixels: PixelDto[]
}