import type { Application } from "pixi.js";

export function getWebglRenderInfo(app: Application): string {
   const gl = app.canvas.getContext("webgl2") ?? app.canvas.getContext("webgl");
   if (!gl) {
      return "";
   }
   const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
   if (!debugInfo) {
      return "";
   }
   const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
   return renderer;
}
