import p5 from "p5";
import * as mathHelpers from './mathHelpers'
import { Ball, Point, AnimatedLine } from './types';

export function drawBall(p: p5, ball: Ball, collisionRadius: number) {
	p.stroke(128, 128, 128)
	p.strokeWeight(0.5)
	p.noFill()

	// - ball previous position
	p.line(ball._.x, ball._.y, ball.x, ball.y)

	// - collision radius
	p.ellipse(ball.x, ball.y, collisionRadius * 2, collisionRadius * 2)
}

export function drawVector(p: p5, origin: Point, vec: Point, color: [number, number, number]) {
	const mag = mathHelpers.getNorm(vec)
	const scale = Math.max(20 * mag, 10)
	p.strokeWeight(0.5)
	p.noFill()
	p.stroke(...color)
	p.line(origin.x, origin.y, origin.x + vec.x * scale, origin.y + vec.y * scale)
}
