import p5 from "p5";
import * as mathHelpers from './mathHelpers'
import { Ball, Point, Line } from './types';

export function drawBall(p: p5, ball: Ball, collisionRadius: number) {
	p.stroke(128, 128, 128)
	p.strokeWeight(0.5)
	p.noFill()

	// - ball previous position
	p.line(ball._.x, ball._.y, ball.x, ball.y)

	// - collision radius
	p.ellipse(ball.x, ball.y, collisionRadius * 2, collisionRadius * 2)
}

export function drawCollision(p: p5, ball: Ball, line: Line, closestPoint: Point, nx: number, ny: number, oldVx: number, oldVy: number) {
	p.stroke(0, 128, 0)
	p.strokeWeight(0.5)
	p.noFill()

	p.line(closestPoint.x, closestPoint.y, closestPoint.x + nx * 20, closestPoint.y + ny * 20)

	p.stroke(128, 128, 128)
	// p.line(ball.x, ball.y, ball.x + nx * 40, ball.y + ny * 40)

	p.stroke(0, 255, 255)
	const oldVelocityMag: number = mathHelpers.getNorm({ x: oldVx, y: oldVy })
	p.line(ball.x, ball.y, ball.x + oldVx / oldVelocityMag * 40, ball.y + oldVy / oldVelocityMag * 40)

	p.stroke(255, 0, 0)
	const velocityMag: number = mathHelpers.getNorm(ball.v)
	p.line(ball.x, ball.y, ball.x + ball.v.x / velocityMag * 40, ball.y + ball.v.y / velocityMag * 40)

  // p.noStroke()
  // p.fill(255, 0, 0)
  // p.ellipse(closestPoint.x, closestPoint.y, 2, 2)
}
