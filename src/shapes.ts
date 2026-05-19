import p5 from "p5";
import * as mathHelpers from './mathHelpers';
import { Ball, AnimatedPoint, AnimatedLine, Polygon } from './types';
import * as debug from './debug';

export function updatePoint(
  p: AnimatedPoint,
  x: number,
  y: number
): void {
  if ('_' in p) {
    p._.x = p.x
    p._.y = p.y
  }
  p.x = x
  p.y = y
}

export function updatePolygon(
  ngon: Polygon,
  rotation: number,
  edgeRotation: number,
): void {
  const { n, cx, cy, r, points, edges } = ngon

  // update base point locations
  for (let i = 0; i < n; i += 1) {
    points[i] = points[i] || { x: 0, y: 0 }
    const theta = rotation + i * Math.PI / 3
    points[i].x = r * Math.cos(theta) + cx
    points[i].y = r * Math.sin(theta) + cy
  }

  const edgeLength = mathHelpers.getDist(points[0], points[1])

  // Derive information from points...
  const centerPoints = []
  const edgeAngles = []
  for (let i = 0; i < 6; i++) {
    const v0 = points[i]
    const v1 = points[(i + 1) % 6]

    centerPoints.push({
      x: (v0.x + v1.x) / 2,
      y: (v0.y + v1.y) / 2,
    })

    const edgeAngle = Math.atan((v1.y - v0.y) / (v1.x - v0.x))
    edgeAngles.push(edgeAngle)
  }

  // Modify and build final edges...
  for (let i = 0; i < n; i++) {
    const curCx = centerPoints[i].x
    const curCy = centerPoints[i].y
    const angle = edgeAngles[i] + edgeRotation

    const modx = Math.cos(angle) * edgeLength / 2
    const mody = Math.sin(angle) * edgeLength / 2

    edges[i] = edges[i] || {
      p0: { x: 0, y: 0, _: { x: 0, y: 0 } },
      p1: { x: 0, y: 0, _: { x: 0, y: 0 } },
    }
    updatePoint(edges[i].p0, curCx - modx, curCy - mody)
    updatePoint(edges[i].p1, curCx + modx, curCy + mody)
  }
}

export function getCollisionUpdate(
  p: p5,
  ball: Ball,
  edges: AnimatedLine[],
  collisionRadius: number,
): {
  nx: number,
  ny: number,
} | null {
  let collisionData: {
    nx: number,
    ny: number,
  } | null = null
  for (const edge of edges) {

    const closestPoint = mathHelpers.getClosestPointOnLine(ball, edge)
    // const pointPos = mathHelpers.getDist(closestPoint, edge.p0) / mathHelpers.getDist(edge.p1, edge.p0)
    //
    // const p0V = mathHelpers.getVelocity(edge.p0)
    // const p1V = mathHelpers.getVelocity(edge.p1)
    // const pointV = mathHelpers.lerp(p0V, p1V, pointPos)

    const dist = mathHelpers.getDist(ball, closestPoint)

    if (dist < collisionRadius) {
      // Normal vector
      const nx = (ball.x - closestPoint.x) / dist
      const ny = (ball.y - closestPoint.y) / dist

      const overlap = collisionRadius - dist

      // New coordinates
      ball.x += nx * overlap
      ball.y += ny * overlap

      // Project velocity vector on to normal, to help get new velocity
      const vDotN = ball.v.x * nx + ball.v.y * ny
      if (vDotN > 0) {
        continue
      }

      const oldV = {
        x: ball.v.x,
        y: ball.v.y,
      }

      ball.v.x -= 2 * vDotN * nx
      ball.v.y -= 2 * vDotN * ny

      debug.drawCollision(p, ball, edge, closestPoint, nx, ny, oldV)

      // debug.drawCollision(p, ball, edge, closestPoint, nx, ny, oldV, pointPos, pointV, p0V, p1V)
      //
      // ball.v.x += pointV.x * 0.1
      // ball.v.y += pointV.y * 0.1

      collisionData = {
        nx,
        ny,
      }
      break
    }
  }
  return collisionData
}


export function drawLines(p: p5, hexColor: number[], lines: AnimatedLine[]) {
  if (hexColor.length !== 3) {
    throw new Error("hexColor vec must have length 3")
  }
  p.stroke(hexColor[0], hexColor[1], hexColor[2])
  for (const line of lines) {
    p.line(line.p0.x, line.p0.y, line.p1.x, line.p1.y)
  }

}

export function drawBalls(p: p5, hexColor: number[], balls: Ball[]) {
  if (hexColor.length !== 3) {
    throw new Error("hexColor vec must have length 3")
  }
  p.noStroke()
  p.fill(hexColor[0], hexColor[1], hexColor[2])
  for (const b of balls) {
    p.ellipse(b.x, b.y, 2, 2)
  }
}
