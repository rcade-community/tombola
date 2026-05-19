import { Point, AnimatedPoint, Line } from './types';

export function getDist(a: Point, b: Point) {
  return Math.sqrt(
    (a.x - b.x) ** 2 +
    (a.y - b.y) ** 2
  )
}

export function getLineLength(l: Line) {
  return getDist(l.p0, l.p1)
}

export function getNorm(x: Point) {
  return getDist(x, { x: 0, y: 0 })
}

export function getDotProduct(a: Point, b: Point) {
  return a.x * b.x + a.y * b.y
}

export function lerp(a: Point, b: Point, t: number) {
  return {
    x: a.x + t * (b.x - a.x),
    y: a.y + t * (b.y - a.y),
  }
}

export function getVelocity(p: AnimatedPoint): Point {
  const v = {
    x: p.x - p._.x,
    y: p.y - p._.y,
  }
  console.log(getNorm(v))
  return v
}

export function getClosestPointOnLine(pt: Point, l: Line): Point {
  const vecToPoint: Point = {
    x: pt.x - l.p0.x,
    y: pt.y - l.p0.y,
  }

  const lineLength = getLineLength(l)
  const lineDirection: Point = {
    x: (l.p1.x - l.p0.x) / lineLength,
    y: (l.p1.y - l.p0.y) / lineLength,
  }

  let projectionDistance = getDotProduct(vecToPoint, lineDirection);
  projectionDistance = Math.max(0, Math.min(lineLength, projectionDistance))

  return {
    x: l.p0.x + projectionDistance * lineDirection.x,
    y: l.p0.y + projectionDistance * lineDirection.y,
  }
}

