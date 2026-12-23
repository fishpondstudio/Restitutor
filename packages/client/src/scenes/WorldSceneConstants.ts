import { hslToRgb } from "@project/shared/src/thirdparty/RandomColor";
import type { StrokeStyle } from "pixi.js";

export const OceanColor = hslToRgb(193, 45, 75);

export const InternalBorder: StrokeStyle = {
   width: 1,
   alpha: 1,
   alignment: 0.5,
   pixelLine: true,
   cap: "round",
   join: "round",
   color: 0x666666,
};

export const WarBorder: StrokeStyle = {
   ...InternalBorder,
   pixelLine: false,
   width: 5,
   alpha: 1,
   color: 0xeb4d4b,
};

export const ExternalBorder: StrokeStyle = {
   width: 2,
   alpha: 1,
   alignment: 0.5,
   pixelLine: true,
   cap: "round",
   join: "round",
   color: 0x888888,
};

export const CoastBorder: StrokeStyle = {
   ...ExternalBorder,
   color: hslToRgb(193, 25, 50),
};

export const Coastlines: StrokeStyle[] = [
   { ...CoastBorder, pixelLine: false, width: 180, alpha: 1, color: hslToRgb(193, 45, 74) },
   { ...CoastBorder, pixelLine: false, width: 120, alpha: 1, color: hslToRgb(193, 45, 73) },
   { ...CoastBorder, pixelLine: false, width: 70, alpha: 1, color: hslToRgb(193, 45, 71) },
   { ...CoastBorder, pixelLine: false, width: 30, alpha: 1, color: hslToRgb(193, 45, 69) },
];
