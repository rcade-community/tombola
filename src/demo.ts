import p5 from "p5"
import { Point, Line } from "./types"
import * as shapes from "./shapes"
import * as mathHelpers from "./mathHelpers"

export function drawClosestPointDemo(p: p5) {
  const ourPoint: Point = {
    x: 50,
    y: 20,
  }
  const ourLine: Line = {
    x0: 10,
    y0: 40,
    x1: 100,
    y1: 100,
  }

  const closestPoint: Point = mathHelpers.getClosestPointOnLine(ourPoint, ourLine)

  shapes.drawBalls(p, [255, 0, 0], [ourPoint, closestPoint])
  shapes.drawLines(p, [0, 0, 255], [ourLine])
}
