import p5 from "p5";
import * as input from "@rcade/plugin-input-classic";
import * as spinners from "@rcade/plugin-input-spinners";
import * as mathHelpers from './mathHelpers';
import * as shapes from './shapes';
import * as sound from './sound';
import * as debug from './debug';
import { PitchType, Ball, Polygon } from './types';
import { NoteObject, midiToNoteObject, midiToHz } from "pitch-utils"

const { PLAYER_1, PLAYER_2, SYSTEM } = input
const P1_SPINNER = spinners.PLAYER_1.SPINNER
const P2_SPINNER = spinners.PLAYER_2.SPINNER

// Rcade game dimensions
const WIDTH = 336;
const HEIGHT = 262;
const COLLISION_RADIUS = 5 // 1.5

enum GameMode {
  PLAY,
  ADJ,
}

const sketch = (p: p5) => {
    let hexagon: Polygon
    let balls: Ball[];
    let gravity: number
    let gameStarted = false;
    let hexagonRotation = 0
    let spinRate = 0.01
    let maxSpinRateMagnitude = 0.025
    let spinRateConversionRatio = 0.05
    let gameMode = GameMode.PLAY
    let hexagonEdgeRotation = 0
    let hexagonEdgeRotationConversionRatio = 0.2
    let currentRoot = 'C'
    let P2B_WAS_PRESSED = false
    let P1UP_WAS_PRESSED = false
    let P1DOWN_WAS_PRESSED = false
    let P1RIGHT_WAS_PRESSED = false
    let P1LEFT_WAS_PRESSED = false
    let P2UP_WAS_PRESSED = false
    let P2DOWN_WAS_PRESSED = false
    let P2RIGHT_WAS_PRESSED = false
    let P2LEFT_WAS_PRESSED = false
    const pentatonic_intervals = [2, 2, 3, 2, 3]
    let pentatonic_p1x = 4
    let pentatonic_p2x = 1


    let rootNote = 60
    let thirdNote = 64

    p.setup = () => {
        p.createCanvas(WIDTH, HEIGHT);
        hexagon = {
            n: 6,
            cx: WIDTH / 2,
            cy: HEIGHT / 2,
            r: 60,
            points: [],
            edges: [],
        }
        gravity = 4.5
        balls = []
        console.log(hexagon)
    };

    let paused = false

    p.draw = () => {
        if (paused) {
          return
        }

        p.background(26, 26, 46);

        if (SYSTEM.ONE_PLAYER) {
          gameMode = GameMode.PLAY
        }

        if (SYSTEM.TWO_PLAYER) {
          gameMode = GameMode.ADJ
        }

        if (!gameStarted) {
          // showStartScreen()
          // return
        }

        // Things to modify:
        // spped of rotation
        // angle of sides
        // gravity
        hexagonRotation += Math.PI * spinRate

        // Draw the hexagon
        shapes.updatePolygon(hexagon, hexagonRotation, hexagonEdgeRotation)

        // Handle ball movement
        for (const b of balls) {
          b.v.y += gravity * 0.005
          shapes.updatePoint(b, b.x + b.v.x, b.y + b.v.y)

          debug.drawBall(p, b, COLLISION_RADIUS)

          // Check for collisions
          const collisionForce = shapes.getCollisionUpdate(p, b, hexagon.edges, COLLISION_RADIUS)
          if (collisionForce) {
            b.v.x += collisionForce.x
            b.v.y += collisionForce.y

            const normNormal = mathHelpers.getNorm(b.v)
            // sound.genChord(p, b, t, normNormal, currentRoot)

            sound.playSound(midiToHz(rootNote), normNormal)
            sound.playSound(midiToHz(thirdNote), normNormal)
            // sound.playSound(midiToHz(fifthNote), normNormal)

            if (PLAYER_1.B) {
              paused = true
              input.once('press', { key: 'A', player: 1 }, () => paused = false)
            }
          }

        }
        // Remove offscreen balls
        balls = balls.filter(pt => pt.x > 0 && pt.x < WIDTH && pt.y > 0 && pt.y < HEIGHT)

        // Add new balls
        if (PLAYER_2.B && !P2B_WAS_PRESSED) {
          let pitchType
          const randVal = Math.random()
          if (randVal < 0.33) {
            pitchType = PitchType.ROOT
          } else if (randVal < 0.67) {
            pitchType = PitchType.THIRD
          } else {
            pitchType = PitchType.FIFTH
          }

          balls.push({
            x: hexagon.cx,
            y: hexagon.cy,
            _: {
              x: hexagon.cx,
              y: hexagon.cy,
            },
            v: {
              x: (Math.random() * 2 - 1) * 0.1,
              y: -1 * Math.random() * 0.1,
            },
            pitchType,
          })
        }
        P2B_WAS_PRESSED = PLAYER_2.B

        if (PLAYER_1.DPAD.up && !P1UP_WAS_PRESSED) {
          currentRoot = sound.getRootChromatic(currentRoot, 1)
          rootNote += 1
        }
        if (PLAYER_1.DPAD.down && !P1DOWN_WAS_PRESSED) {
          currentRoot = sound.getRootChromatic(currentRoot, -1)
          rootNote -= 1
        }
        if (PLAYER_1.DPAD.right && !P1RIGHT_WAS_PRESSED) {
          currentRoot = sound.getRootCircleOfFifths(currentRoot, 'up')
          // thirdNote += 1
          // fifthNote += 1
          pentatonic_p1x = (pentatonic_p1x + 1) % 5
          rootNote += pentatonic_intervals[pentatonic_p1x]
        }
        if (PLAYER_1.DPAD.left && !P1LEFT_WAS_PRESSED) {
          currentRoot = sound.getRootCircleOfFifths(currentRoot, 'down')
          // thirdNote -= 1
          // fifthNote -= 1
          rootNote -= pentatonic_intervals[pentatonic_p1x]
          pentatonic_p1x = (pentatonic_p1x + 4) % 5
        }
        if (PLAYER_2.DPAD.up && !P2UP_WAS_PRESSED) {
          thirdNote += 1
        }
        if (PLAYER_2.DPAD.down && !P2DOWN_WAS_PRESSED) {
          thirdNote -= 1
        }
        if (PLAYER_2.DPAD.right && !P2RIGHT_WAS_PRESSED) {
          pentatonic_p2x = (pentatonic_p2x + 1) % 5
          thirdNote += pentatonic_intervals[pentatonic_p2x]
        }
        if (PLAYER_2.DPAD.left && !P2LEFT_WAS_PRESSED) {
          thirdNote -= pentatonic_intervals[pentatonic_p2x]
          pentatonic_p2x = (pentatonic_p2x + 4) % 5
        }
        P1UP_WAS_PRESSED = PLAYER_1.DPAD.up
        P1DOWN_WAS_PRESSED = PLAYER_1.DPAD.down
        P1RIGHT_WAS_PRESSED = PLAYER_1.DPAD.right
        P1LEFT_WAS_PRESSED = PLAYER_1.DPAD.left
        P2UP_WAS_PRESSED = PLAYER_2.DPAD.up
        P2DOWN_WAS_PRESSED = PLAYER_2.DPAD.down
        P2RIGHT_WAS_PRESSED = PLAYER_2.DPAD.right
        P2LEFT_WAS_PRESSED = PLAYER_2.DPAD.left

        if (P1_SPINNER) {
          const stepDelta = P1_SPINNER.consume_step_delta()

          if (gameMode === GameMode.PLAY) {
            spinRate += stepDelta * spinRateConversionRatio * 0.01
            spinRate = Math.max(-maxSpinRateMagnitude, Math.min(maxSpinRateMagnitude, spinRate))
          } else {
            spinRateConversionRatio += stepDelta / P1_SPINNER.step_resolution * 0.01
          }
        }

        if (P2_SPINNER) {
          const stepDelta = P2_SPINNER.consume_step_delta()

          if (gameMode === GameMode.PLAY) {
            hexagonEdgeRotation += stepDelta * hexagonEdgeRotationConversionRatio * 0.1
          } else {
            hexagonEdgeRotationConversionRatio += stepDelta / P2_SPINNER.step_resolution * 0.01
          }

        }

        shapes.drawLines(p, [0, 255, 0], hexagon.edges)
        shapes.drawBalls(p, [255, 255, 255], balls)

        p.textSize(10);
        if (paused) {
          p.text('press P1A to continue', 10, HEIGHT - 10)
        } else if (PLAYER_1.B) {
          p.text('pausing on next collision', 10, HEIGHT - 10)
        } else {
          p.text('hold P1B to pause on next collision', 10, HEIGHT - 10)
        }
        if (gameMode === GameMode.ADJ) {

          const asStr = (x: NoteObject) => `${x['note']}${x['octave']}`

          let spacer = 25
          for (const [label, value] of [
            [`spinRate`, spinRate],
            [`spinRateConversionRatio`, spinRateConversionRatio],
            [`hexagon rotation`, hexagonEdgeRotation],
            [`hexagon rotation ratio`, hexagonEdgeRotationConversionRatio],
            [
              `current chord`,
              `${asStr(midiToNoteObject(rootNote))} ${asStr(midiToNoteObject(thirdNote))}`
            ],
          ]) {
            p.text(`${label}: ${value}`, 10, spacer)
            spacer += 15
          }
        }
    };
};

new p5(sketch, document.getElementById("sketch")!);
