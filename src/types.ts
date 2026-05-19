export enum PitchType {
  ROOT,
  THIRD,
  FIFTH,
}

export type Point = {
  x: number,
  y: number,
}

export type AnimatedPoint = {
  x: number,
  y: number,
  _: Point,
}

export type Ball = {
  x: number,
  y: number,
  _: Point,
  v: Point,
  pitchType: PitchType,
}

export type Line = {
  p0: Point,
  p1: Point,
}

export type AnimatedLine = {
  p0: AnimatedPoint,
  p1: AnimatedPoint,
}

export type Polygon = {
  n: number,
  cx: number,
  cy: number,
  r: number,
  points: Point[],
  edges: AnimatedLine[],
}
