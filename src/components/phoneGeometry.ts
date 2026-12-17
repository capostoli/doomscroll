// Calibrated against the hero photograph (2160×3840): the blank display rectangle is
// detected at x=674, y=952, w=927, h=1997 and the interactive UI is mapped onto it.
export const STAGE_W = 1600;
export const STAGE_H = 900;
export const SCREEN_W = 390;
export const SCREEN_H = 840;

const SRC = { x: 674, y: 952, w: 927, h: 1997, imgW: 2160, imgH: 3840 };

export const SCREEN_RENDER_H = 790;
export const S = SCREEN_RENDER_H / SRC.h; // hero image scale (source px → stage px)
export const SCREEN_RENDER_W = SRC.w * S;
export const UI_SCALE = SCREEN_RENDER_W / SCREEN_W;

export const TARGET_CX = 880;
export const TARGET_CY = 450;
export const SCREEN_LEFT = TARGET_CX - SCREEN_RENDER_W / 2;
export const SCREEN_TOP = TARGET_CY - SCREEN_RENDER_H / 2;

export const IMG_W = SRC.imgW * S;
export const IMG_H = SRC.imgH * S;
export const IMG_LEFT = TARGET_CX - (SRC.x + SRC.w / 2) * S;
export const IMG_TOP = TARGET_CY - (SRC.y + SRC.h / 2) * S;
export const IMG_CX_LOCAL = (SRC.x + SRC.w / 2) * S;
export const IMG_CY_LOCAL = (SRC.y + SRC.h / 2) * S;

// Body outline relative to the active display, in logical phone UI units.
export const BODY = { left: -19, top: -28, width: 427, height: 894, radius: 64 };
