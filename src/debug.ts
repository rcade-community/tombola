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

function drawVectorAngle(p: p5, origin: Point, vec: Point) {
	const mag = mathHelpers.getNorm(vec)
	const scale = Math.max(20 * mag, 10)
	p.line(origin.x, origin.y, origin.x + vec.x * scale, origin.y + vec.y * scale)
}

export function drawCollision(
	p: p5,
	ball: Ball,
	edge: AnimatedLine,
	closestPoint: Point,
	nx: number,
	ny: number,
	oldV: Point,
	// pointPos: number,
	// pointV: Point,
) {
	p.strokeWeight(0.5)
	p.noFill()

	p.stroke(0, 128, 0)
	p.line(closestPoint.x, closestPoint.y, closestPoint.x + nx * 20, closestPoint.y + ny * 20)

	// const pointCoords = mathHelpers.lerp(edge.p0, edge.p1, pointPos)
	// p.ellipse(pointCoords.x, pointCoords.y, 5, 5)

	// drawVectorAngle(p, edge.p0, p0V)
	// drawVectorAngle(p, edge.p1, p1V)
	// drawVectorAngle(p, closestPoint, pointV)

	p.stroke(0, 255, 255)
	drawVectorAngle(p, ball, oldV)

	p.stroke(255, 0, 0)
	drawVectorAngle(p, ball, ball.v)
}
