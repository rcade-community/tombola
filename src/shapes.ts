import p5 from "p5";
import * as mathHelpers from './mathHelpers';
import { Ball, Point, AnimatedPoint, AnimatedLine, Polygon } from './types';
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
): Point | null {
  let force = null
  for (const edge of edges) {

    const closestPoint = mathHelpers.getClosestPointOnLine(ball, edge)
    const pointPos = mathHelpers.getDist(closestPoint, edge.p0) / mathHelpers.getDist(edge.p1, edge.p0)

    const p0V = mathHelpers.getVelocity(edge.p0)
    const p1V = mathHelpers.getVelocity(edge.p1)
    const pointV = mathHelpers.lerp(p0V, p1V, pointPos)

    const dist = mathHelpers.getDist(ball, closestPoint)

    if (dist < collisionRadius) {
      force = force || { x: 0, y: 0 }

      // Normal vector
      const nx = (ball.x - closestPoint.x) / dist
      const ny = (ball.y - closestPoint.y) / dist

      const overlap = collisionRadius - dist

      // Project velocity vector on to normal, to help get new velocity
      const vDotN = ball.v.x * nx + ball.v.y * ny
      if (vDotN > 0) {
        // TODO: when does this happen...?
        continue
      }

      // New coordinates
      ball.x += nx * overlap
      ball.y += ny * overlap
	    debug.drawVector(p, ball, { x: nx * overlap, y: ny * overlap }, [128, 0, 0])

      force.x -= 1.95 * vDotN * nx
      force.y -= 1.95 * vDotN * ny
	    debug.drawVector(p, ball, { x: 1.5 * vDotN * nx, y: 1.5 * vDotN * ny }, [128, 0, 0])

      // TODO: this behavior uhh doesn't look good
      // perhaps only a component of this energy should be transferred to the ball...?
      // yes! the part that's perpendicular to the edge
      const pVDotN = pointV.x * nx + pointV.y * ny
      force.x += pVDotN * nx * 0.25
      force.y += pVDotN * ny * 0.25
	    debug.drawVector(p, ball, { x: pVDotN * nx, y: pVDotN * ny }, [128, 0, 0])

      // idea from stephen: measure total energy in system
      //
      // idea from amilia:
      // - log everything to a file [or maybe just memory]
      // - add watch conditions, like
      //   - ball staying close to a side for 2-3+ frames
      //   - ball escaping bounds
      //   - some button pressed to mark a moment to investigate
      // - add mode for scrubbing back & forth
      //
      // other idea from amilia: add a buffer zone around the collision radius.
      // allow the ball to pass into the edge by a LITTLE bit, then bounce as if
      // it had only just hit

      debug.drawVector(p, closestPoint, { x: nx, y: ny }, [0, 128, 0])
    }
  }
  if (force) {
	  debug.drawVector(p, ball, ball.v, [0, 255, 255])
	  debug.drawVector(p, ball, {
		  x: ball.v.x + force.x,
		  y: ball.v.y + force.y,
	  }, [255, 0, 0])
  }
  return force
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
