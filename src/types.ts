export enum PitchType {
  ROOT,
  THIRD,
  FIFTH,
}

export type Point = {
  x: number
  y: number
}

export type AnimatedPoint = {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  pitchType: PitchType
}

export type Line = {
  x0: number,
  y0: number,
  x1: number,
  y1: number,
}
