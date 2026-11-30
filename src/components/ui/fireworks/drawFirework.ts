import {BURST_MS, FADE_MS, HOLD_MS} from './constants';
import type {Firework, Stroke} from './fireworkGeometry';

/** The pencil's line widths: the rise, the burst's firm pass and its echo */
const LINE = {rise: 0.8, firm: 0.9, echo: 0.55, spark: 0.8};
/** The burst's two passes: how strongly each shows */
const PASS_ALPHA = {firm: 0.9, echo: 0.4, rise: 0.8, spark: 0.75};
/** The spark at the head of the rise, and the trail behind it */
const RISE_HEAD_RADIUS = 1;
const RISE_TRAIL = 0.35;
/** The burst opens from this share of its size */
const BURST_START_SCALE = 0.35;
/** A spark: its length in pixels, where it starts as a multiple of the size, and how much it fades as it flies */
const SPARK = {length: 1.8, from: 1.1, fadeTo: 0.5};

const easeOut = (progress: number) => 1 - Math.pow(1 - progress, 3);

/** Draw the first `length` pixels of a stroke. */
const strokePart = (
  context: CanvasRenderingContext2D,
  {points, lengths}: Stroke,
  length: number,
) => {
  if (length <= 0) return;
  context.beginPath();
  context.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    if (lengths[i] <= length) {
      context.lineTo(points[i].x, points[i].y);
      continue;
    }
    const share = (length - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    context.lineTo(
      points[i - 1].x + (points[i].x - points[i - 1].x) * share,
      points[i - 1].y + (points[i].y - points[i - 1].y) * share,
    );
    break;
  }
  context.stroke();
};

/** The burst at `progress` (0 to 1) of being drawn, scaled about its centre. */
const drawBurst = (
  context: CanvasRenderingContext2D,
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
  strokes.forEach(stroke =>
    strokePart(context, stroke, stroke.total * progress),
  );
  context.globalAlpha = alpha * PASS_ALPHA.echo;
  context.lineWidth = LINE.echo / scale;
  echoes.forEach(stroke =>
    strokePart(context, stroke, stroke.total * progress),
  );
  context.restore();
};

/** A little spark climbing, trailing a pencil line. */
const drawRise = (
  context: CanvasRenderingContext2D,
  {x, y, rise, riseDistance, riseDrift}: Firework,
  age: number,
  opacity: number,
) => {
  const head = easeOut(age / rise);
  const tail = Math.max(0, head - RISE_TRAIL);
  const headX = x + riseDrift * (1 - head);
  const headY = y + riseDistance * (1 - head);
  context.globalAlpha = opacity * PASS_ALPHA.rise;
  context.lineWidth = LINE.rise;
  context.beginPath();
  context.moveTo(x + riseDrift * (1 - tail), y + riseDistance * (1 - tail));
  context.lineTo(headX, headY);
  context.stroke();
  context.beginPath();
  context.arc(headX, headY, RISE_HEAD_RADIUS, 0, Math.PI * 2);
  context.fill();
};

/** The sparks flying out of a burst. */
const drawSparks = (
  context: CanvasRenderingContext2D,
  {x, y, size, sparks}: Firework,
  sinceBurst: number,
  alpha: number,
) => {
  const flight = easeOut(Math.min(1, sinceBurst / (BURST_MS + HOLD_MS)));
  context.globalAlpha = alpha * PASS_ALPHA.spark * (1 - flight * SPARK.fadeTo);
  context.lineWidth = LINE.spark;
  for (const {angle, reach} of sparks) {
    const distance = size * (SPARK.from + (reach - SPARK.from) * flight);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    context.beginPath();
    context.moveTo(
      x + cos * (distance - SPARK.length),
      y + sin * (distance - SPARK.length),
    );
    context.lineTo(x + cos * distance, y + sin * distance);
    context.stroke();
  }
};

/**
 * Draw one firework `age` milliseconds after it went off: it rises, bursts,
 * holds, then fades. `still` draws it whole and unmoving (reduced motion).
 */
export const drawFirework = (
  context: CanvasRenderingContext2D,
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
    BURST_START_SCALE + (1 - BURST_START_SCALE) * opening,
    alpha,
  );
  drawSparks(context, firework, sinceBurst, alpha);
};
