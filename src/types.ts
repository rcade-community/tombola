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
  p: Point,
  pp: Point,
  vx: number,
  vy: number,
}

export type Ball = {
  p: Point,
  pp: Point,
  vx: number,
  vy: number,
  pitchType: PitchType,
}

export type Line = {
  p0: Point,
  p1: Point,
}

export type AnimatedLine = {
  l: Line,
  pl: Line,
}
