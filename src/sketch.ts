import p5 from "p5";
import { PLAYER_1, SYSTEM } from "@rcade/plugin-input-classic";
import * as mathHelpers from './mathHelpers';
import * as shapes from './shapes';
import { Point, AnimatedPoint, Line } from './types';

// Rcade game dimensions
const WIDTH = 336;
const HEIGHT = 262;
const COLLISION_RADIUS = 3
const ADD_BALL_THROTTLE_TIMER = 10

function showStartScreen() {
  // Show start screen
  p.fill(255);
  p.textSize(18);
  p.textAlign(p.CENTER, p.CENTER);
  p.text("Press 1P START", WIDTH / 2, HEIGHT / 2);
  p.textSize(12);
  p.text("Use D-PAD to move", WIDTH / 2, HEIGHT / 2 + 30);

  if (SYSTEM.ONE_PLAYER) {
      gameStarted = true;
  }
}

const sketch = (p: p5) => {
    let cx: number;
    let cy: number;
    let hexagonPoints: Point[];
    let balls: AnimatedPoint[];
    let gravity: number
    const speed = 4;
    const ballSize = 20;
    let gameStarted = false;
    let lastPointAt

    p.setup = () => {
        p.createCanvas(WIDTH, HEIGHT);
        cx = WIDTH / 2;
        cy = HEIGHT / 2;
        gravity = 4.5
        balls = []
    };

    let t = 0
    const deltaT = 1
    p.draw = () => {
        p.background(26, 26, 46);

        if (!gameStarted) {
          // showStartScreen()
          // return
        }

        const hexagonRotation = Math.PI * 0.01 * t
        const hexagonEdgeRotation = Math.sin(Math.PI * 0.001 * t) * Math.PI / 4

        // Draw the hexagon
        const hexagonPoints = shapes.generateHexagonPoints(
          WIDTH / 2,
          HEIGHT / 2,
          40,  // radius
          hexagonRotation,
        )
        const edges = shapes.getHexagonEdges(
          hexagonPoints,
          hexagonEdgeRotation,
        )
        shapes.drawLines(p, [0, 255, 0], edges)

        // Draw the balls
        shapes.drawBalls(p, [255, 255, 255], balls)

        // Handle ball movement
        for (const b of balls) {
          b.px = b.x
          b.py = b.y

          // Check for collisions
          let hasCollision = false
          const didCollide = shapes.getCollisionUpdate(b, edges, COLLISION_RADIUS)
          if (!didCollide) {
            b.vy += gravity * 0.005
            b.x = b.px + b.vx
            b.y = b.py + b.vy
          }
        }

        // Remove offscreen balls
        balls = balls.filter(pt => pt.x > 0 && pt.x < WIDTH && pt.y > 0 && pt.y < HEIGHT)

        // Add new balls
        if (PLAYER_1.DPAD.up && (!lastPointAt || (t - lastPointAt) > ADD_BALL_THROTTLE_TIMER)) {
          balls.push({
            x: cx,
            y: cy,
            px: cx,
            py: cy,
            vx: (Math.random() * 2 - 1) * 0.1, vy: -1 * Math.random() * 0.1
          })

          lastPointAt = t
        }

        t += deltaT;
    };
};

new p5(sketch, document.getElementById("sketch")!);
