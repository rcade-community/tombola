import { Point, AnimatedPoint, Line } from './types';

export function getDist(a: Point, b: Point) {
  return Math.sqrt(
    (a.x - b.x) ** 2 +
    (a.y - b.y) ** 2
  )
}

export function getNorm(x: Point) {
  return getDist(x, { x: 0, y: 0 })
}

export function getDotProduct(a: Point, b: Point) {
  return a.x * b.x + a.y * b.y
}

export function getClosestPointOnLine(pt: Point, l: Line): Point | null {
  const vecToPoint: Point = {
    x: pt.x - l.x0,
    y: pt.y - l.y0,
  }

  const vecOfLine: Line = {
    x: l.x1 - l.x0,
    y: l.y1 - l.y0,
  }

  let t = getDotProduct(vecToPoint, vecOfLine) / (getNorm(vecOfLine)**2)
  t = Math.max(0, Math.min(1, t))

  return {
    x: l.x0 + t * (l.x1 - l.x0),
    y: l.y0 + t * (l.y1 - l.y0),
  }
}

