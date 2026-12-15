import {BURST_MS, DRAWING, FADE_MS, HOLD_MS} from './constants';
import type {Firework, Stroke} from './fireworkGeometry';

const {line: LINE, alpha: PASS_ALPHA, spark: SPARK} = DRAWING;

const easeOut = (progress: number) => 1 - Math.pow(1 - progress, 3);

/** Add the first `length` pixels of a stroke to the path being built. */
const tracePart = (
  context: OffscreenCanvasRenderingContext2D,
  {points, lengths}: Stroke,
  length: number,
) => {
  if (length <= 0) return;
  const [{x: startX, y: startY}] = points;
  context.moveTo(startX, startY);
  for (let i = 1; i < points.length; i++) {
    const {x: pointX, y: pointY} = points[i];
    if (lengths[i] <= length) {
      context.lineTo(pointX, pointY);
      continue;
    }
    const {x: previousX, y: previousY} = points[i - 1];
    const share = (length - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    context.lineTo(
      previousX + (pointX - previousX) * share,
      previousY + (pointY - previousY) * share,
    );
    break;
  }
};

/**
 * Draw the first `progress` (0 to 1) of every stroke as one path, so a pass
 * of the burst costs the canvas a single `stroke()`.
 */
const strokeAll = (
  context: OffscreenCanvasRenderingContext2D,
  strokes: Stroke[],
  progress: number,
) => {
  context.beginPath();
  for (const stroke of strokes) {
    tracePart(context, stroke, stroke.total * progress);
  }
  context.stroke();
};

/** The burst at `progress` (0 to 1) of being drawn, scaled about its centre. */
const drawBurst = (
  context: OffscreenCanvasRenderingContext2D,
  firework: Firework,
  progress: number,
  scale: number,
  alpha: number,
) => {
  const {x, y, strokes, echoes} = firework;
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.translate(-x, -y);
  context.globalAlpha = alpha * PASS_ALPHA.firm;
  context.lineWidth = LINE.firm / scale;
  strokeAll(context, strokes, progress);
  context.globalAlpha = alpha * PASS_ALPHA.echo;
  context.lineWidth = LINE.echo / scale;
  strokeAll(context, echoes, progress);
  context.restore();
};

/** A little spark climbing, trailing a pencil line. */
const drawRise = (
  context: OffscreenCanvasRenderingContext2D,
  {x, y, rise, riseDistance, riseDrift}: Firework,
  age: number,
  opacity: number,
) => {
  const head = easeOut(age / rise);
  const tail = Math.max(0, head - DRAWING.riseTrail);
  const headX = x + riseDrift * (1 - head);
  const headY = y + riseDistance * (1 - head);
  context.globalAlpha = opacity * PASS_ALPHA.rise;
  context.lineWidth = LINE.rise;
  context.beginPath();
  context.moveTo(x + riseDrift * (1 - tail), y + riseDistance * (1 - tail));
  context.lineTo(headX, headY);
  context.stroke();
  context.beginPath();
  context.arc(headX, headY, DRAWING.riseHeadRadius, 0, Math.PI * 2);
  context.fill();
};

/** The sparks flying out of a burst, drawn as one path. */
const drawSparks = (
  context: OffscreenCanvasRenderingContext2D,
  {x, y, size, sparks}: Firework,
  sinceBurst: number,
  alpha: number,
) => {
  const flight = easeOut(Math.min(1, sinceBurst / (BURST_MS + HOLD_MS)));
  context.globalAlpha = alpha * PASS_ALPHA.spark * (1 - flight * SPARK.fadeTo);
  context.lineWidth = LINE.spark;
  context.beginPath();
  for (const {angle, reach} of sparks) {
    const distance = size * (SPARK.from + (reach - SPARK.from) * flight);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    context.moveTo(
      x + cos * (distance - SPARK.length),
      y + sin * (distance - SPARK.length),
    );
    context.lineTo(x + cos * distance, y + sin * distance);
  }
  context.stroke();
};

/**
 * Draw one firework `age` milliseconds after it went off: it rises, bursts,
 * holds, then fades. `still` draws it whole and unmoving (reduced motion).
 */
export const drawFirework = (
  context: OffscreenCanvasRenderingContext2D,
  firework: Firework,
  age: number,
  opacity: number,
  still: boolean,
) => {
  if (still) {
    drawBurst(context, firework, 1, 1, opacity);
    return;
  }
  if (age < 0) return;
  if (age < firework.rise) {
    drawRise(context, firework, age, opacity);
    return;
  }
  const sinceBurst = age - firework.rise;
  const opening = easeOut(Math.min(1, sinceBurst / BURST_MS));
  const fading = sinceBurst - BURST_MS - HOLD_MS;
  const alpha = opacity * (fading > 0 ? Math.max(0, 1 - fading / FADE_MS) : 1);
  drawBurst(
    context,
    firework,
    opening,
    DRAWING.burstStartScale + (1 - DRAWING.burstStartScale) * opening,
    alpha,
  );
  drawSparks(context, firework, sinceBurst, alpha);
};
