import p5 from "p5";
import * as mathHelpers from './mathHelpers';
import { Point, AnimatedPoint, Line } from './types';

export function generateHexagonPoints(
  cx: number,
  cy: number,
  r: number,
  theta0: number,
): Point[] {
  const points: Point[] = []
  for (let i = 0; i < 6; i += 1) {
    const theta = theta0 + i * Math.PI / 3
    const x = r * Math.cos(theta) + cx
    const y = r * Math.sin(theta) + cy

    points.push({ x, y })
  }
  return points
}

export function getHexagonEdges(
  vertices: Point[],
  modAngle: number,
) {
  if (vertices.length != 6) {
    throw new Error("Vertices must have length 6")
  }

  const edgeLength = mathHelpers.getDist(vertices[0], vertices[1])

  // Derive information from points...
  const centerPoints = []
  const edgeAngles = []
  for (let i = 0; i < 6; i++) {
    const v0 = vertices[i]
    const v1 = vertices[(i + 1) % 6]

    centerPoints.push({
      x: (v0.x + v1.x) / 2,
      y: (v0.y + v1.y) / 2,
    })

    const edgeAngle = Math.atan((v1.y - v0.y) / (v1.x - v0.x))
    edgeAngles.push(edgeAngle)
  }

  // Modify and build final edges...
  const edges: Line[] = []
  for (let i = 0; i < 6; i++) {
    const curCx = centerPoints[i].x
    const curCy = centerPoints[i].y
    const angle = edgeAngles[i] + modAngle

    const modx = Math.cos(angle) * edgeLength / 2
    const mody = Math.sin(angle) * edgeLength / 2

    edges.push({
      x0: curCx - modx,
      y0: curCy - mody,
      x1: curCx + modx,
      y1: curCy + mody,
    })
  }

  return edges
}

export function getCollisionUpdate(
  ball: AnimatedPoint,
  edges: Line[],
  collisionRadius: number,
): {
  x: float,
  y: float,
  vx: float,
  vy: float,
  nx: float,
  ny: float,
} | null {
  let collisionData: {
    x: float,
    y: float,
    vx: float,
    vy: float,
    nx: float,
    ny: float,
  } | null = null
  for (const edge of edges) {
    const closestPoint = mathHelpers.getClosestPointOnLine(ball, edge)

    if (!closestPoint) {
      continue
    }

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
      const vDotN = ball.vx * nx + ball.vy * ny
      if (vDotN > 0) {
        continue
      }

      ball.vx -= 2 * vDotN * nx
      ball.vy -= 2 * vDotN * ny

      collisionData = {
        nx,
        ny,
      }
      break
    }
  }
  return collisionData
}


export function drawLines(p: p5, hexColor: float[], lines: Line[]) {
  if (hexColor.length !== 3) {
    throw new Error("hexColor vec must have length 3")
  }
  p.stroke(hexColor[0], hexColor[1], hexColor[2])
  for (const line of lines) {
    p.line(line.x0, line.y0, line.x1, line.y1)
  }

}

export function drawBalls(p: p5, hexColor: float[], balls: Point[]) {
  if (hexColor.length !== 3) {
    throw new Error("hexColor vec must have length 3")
  }
  p.noStroke()
  p.fill(hexColor[0], hexColor[1], hexColor[2])
  for (const b of balls) {
    p.ellipse(b.x, b.y, 2, 2)
  }
}
