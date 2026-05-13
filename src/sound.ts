import { PitchType, AnimatedPoint } from './types'
import { namedNoteToHz, semitonesToHz } from "pitch-utils"

const audioCtx = new AudioContext();

// let LAST_PLAYED_AT
export function playSound(frequency: number, v: number) {
  // const curTime = performance.now()

  const gainNode = audioCtx.createGain();
  gainNode.connect(audioCtx.destination);
  gainNode.gain.value = 0.6
  // gainNode.gain.value = Math.max(0, Math.log(v))

  const oscillator = audioCtx.createOscillator();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
  // oscillator.connect(gainNode);

  const noteTime = 0.5;

  // add envelope for decaying
  const envelope = audioCtx.createGain();
  envelope.gain.setValueAtTime(1, audioCtx.currentTime);
  envelope.gain.exponentialRampToValueAtTime(
    0.01,
    audioCtx.currentTime + noteTime,
  );
  oscillator.connect(envelope);
  envelope.connect(gainNode);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + noteTime);

  // LAST_PLAYED_AT = curTime
}

export function genConstantPitch(p: p5, ball: AnimatedPoint, t: number, v: number) {
  playSound(440, v)
}


function getChord(
  root: string,
  chordType: 'major' | 'minor',
): { [pitchType: PitchType]: number } {
  const rootHz = namedNoteToHz(root)
  switch (chordType) {
    case 'major':
      return {
        [PitchType.ROOT]: rootHz,
        [PitchType.THIRD]: semitonesToHz(4, rootHz),
        [PitchType.FIFTH]: semitonesToHz(7, rootHz),
      }
    case 'minor':
      return {
        [PitchType.ROOT]: rootHz,
        [PitchType.THIRD]: semitonesToHz(3, rootHz),
        [PitchType.FIFTH]: semitonesToHz(7, rootHz),
      }
    default:
      throw new Error("BLARP")
  }
}


export function getRootChromatic(root: string, direction: 1 | -1) {
  const order = [
    'C',
    'C#',
    'D',
    'D#',
    'E',
    'F',
    'F#',
    'G',
    'G#',
    'A',
    'A#',
    'B',
  ]
  let newIx = (order.indexOf(root) + direction) % (order.length)
  if (newIx < 0) {
    newIx = newIx + order.length
  }
  return order[newIx]
}

export function getRootCircleOfFifths(root: string, direction: 'up' | 'down') {
  const order = [
    'C',
    'G',
    'D',
    'A',
    'E',
    'B',
    'F#',
    'C#',
    'G#',
    'D#',
    'A#',
    'F',
  ]
  let newIx = (order.indexOf(root) + direction) % (order.length)
  if (newIx < 0) {
    newIx = newIx + order.length
  }
  return order[newIx]
}


export function genChord(p: p5, ball: AnimatedPoint, t: number, v: number, root: string) {
  const freqMap = getChord(root, 'major')

  // playSound(freqMap[ball.pitchType], v)
  for (const hz of Object.values(freqMap)) {
    playSound(hz, v)
  }
}
