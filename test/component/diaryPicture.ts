/**
 * Helpers for the component tests of Diary to Paint's picture, in the
 * Projects section: find its parts the way a reader sees them (the diary
 * page, its words and scribbles, the arrow, the painting and its rods), and
 * measure them in the browser.
 */
import {boxParts} from './displayBox';

/** The Diary to Paint box, by the name on its seal strip */
export const DIARY_BOX = 'Diary to Paint';

/** The date, the keywords and their translations, as the spec writes them (DIA-2, DIA-3, DIA-4) */
export const DIARY_DATE = 'Oct 10 2026';
export const KEYWORDS = ['伸出触角向外求', '抱抱你', '一件件的去做'];
export const TRANSLATIONS = [
  'reach outward',
  'a hug for you',
  'do one thing at a time',
];

/** The box's picture: the part between its seal strip and its text */
export const diaryPicture = () => boxParts(DIARY_BOX)[1];

/** The picture's drawing */
export const diaryDrawing = () =>
  diaryPicture().querySelector('svg[role="img"]') as SVGSVGElement;

export const boxOf = (element: Element) => element.getBoundingClientRect();

/** How many screen pixels one unit of the drawing takes */
export const drawingScale = () =>
  boxOf(diaryDrawing()).width / diaryDrawing().viewBox.baseVal.width;

/** The smallest box holding all of `boxes` */
export const unionOf = (boxes: readonly DOMRect[]) => {
  const left = Math.min(...boxes.map(box => box.left));
  const top = Math.min(...boxes.map(box => box.top));
  const right = Math.max(...boxes.map(box => box.right));
  const bottom = Math.max(...boxes.map(box => box.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
};

/** The painting: the drawing's one image */
export const painting = () =>
  diaryDrawing().querySelector('image') as SVGImageElement;

/** Every shape the drawing draws, in the order it draws them */
export const shapesOf = (drawing: SVGSVGElement) =>
  Array.from(
    drawing.querySelectorAll<SVGGraphicsElement>(
      'rect, circle, ellipse, line, polyline, polygon, path, text, image',
    ),
  );

const pathsOf = () => Array.from(diaryDrawing().querySelectorAll('path'));

/** The diary page: the largest rectangle left of the painting */
export const diaryPage = () => {
  const paintingLeft = boxOf(painting()).left;
  const area = (element: Element) => {
    const {width, height} = boxOf(element);
    return width * height;
  };
  return Array.from(diaryDrawing().querySelectorAll('rect'))
    .filter(rect => boxOf(rect).right < paintingLeft)
    .sort((first, second) => area(second) - area(first))[0];
};

/** Whether `inner` lies inside `outer`, give or take half a pixel */
export const isInside = (inner: DOMRect, outer: DOMRect) =>
  inner.left >= outer.left - 0.5 &&
  inner.right <= outer.right + 0.5 &&
  inner.top >= outer.top - 0.5 &&
  inner.bottom <= outer.bottom + 0.5;

/** Every shape on the diary page, the page itself left out */
export const onPage = () => {
  const page = diaryPage();
  const pageBox = boxOf(page);
  return shapesOf(diaryDrawing()).filter(
    shape => shape !== page && isInside(boxOf(shape), pageBox),
  );
};

/** The margin: the straight line down the page, as tall as the page */
export const marginLine = () => {
  const pageHeight = boxOf(diaryPage()).height;
  return pathsOf().find(path => {
    const {width, height} = boxOf(path);
    return width < 1 && height > pageHeight * 0.9;
  })!;
};

/** The page's scribbled lines: every line on the page but its margin */
export const scribbles = () => {
  const margin = marginLine();
  return onPage().filter(
    shape => shape instanceof SVGPathElement && shape !== margin,
  );
};

/** A text the drawing writes, by its words */
export const drawnText = (words: string) =>
  Array.from(diaryDrawing().querySelectorAll('text')).find(
    text => text.textContent === words,
  )!;

/** The words of every text the drawing writes */
export const drawnWords = () =>
  Array.from(diaryDrawing().querySelectorAll('text')).map(
    text => text.textContent,
  );

/**
 * Where a text starts and its baseline, on screen: from the drawing's own
 * geometry, whatever face the text is set in.
 */
export const textStart = (text: SVGTextElement) => {
  const {x, y} = text.getStartPositionOfChar(0);
  const point = new DOMPoint(x, y).matrixTransform(text.getScreenCTM()!);
  return {left: point.x, baseline: point.y};
};

/** The paths between the diary page and the painting: the arrow */
export const arrowPaths = () => {
  const pageRight = boxOf(diaryPage()).right;
  const paintingLeft = boxOf(painting()).left;
  return pathsOf().filter(path => {
    const {left, right} = boxOf(path);
    return left >= pageRight && right <= paintingLeft;
  });
};

/** Whether an arrow head points right: two strokes meeting at a tip right of where they start */
export const pointsRight = (head: SVGPathElement) => {
  const length = head.getTotalLength();
  const start = head.getPointAtLength(0);
  const tip = head.getPointAtLength(length / 2);
  const end = head.getPointAtLength(length);
  return (
    (head.getAttribute('d')?.match(/L/g) ?? []).length === 2 &&
    Math.abs(end.x - start.x) < 0.5 &&
    tip.x > start.x
  );
};

/** The rods: the lines that reach past both sides of the painting, top first */
export const rods = () => {
  const {left: paintingLeft, right: paintingRight} = boxOf(painting());
  return pathsOf()
    .filter(path => {
      const {left, right} = boxOf(path);
      return left < paintingLeft && right > paintingRight;
    })
    .sort((first, second) => boxOf(first).top - boxOf(second).top);
};

/** How light a colour is, from 0 (black) to 1 (white) */
const luminance = (colour: string) => {
  const [red, green, blue] = (colour.match(/[\d.]+/g) ?? [])
    .slice(0, 3)
    .map(channel => {
      const value = Number(channel) / 255;
      return value <= 0.03928
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** The contrast between two colours, from 1 (none) to 21 */
export const contrastOf = (first: string, second: string) => {
  const [lighter, darker] = [luminance(first), luminance(second)].sort(
    (one, other) => other - one,
  );
  return (lighter + 0.05) / (darker + 0.05);
};

/** The painting's own width and height, read off the image file it shows */
export const paintingFileSize = async () => {
  const address = new URL(
    painting().getAttribute('href')!,
    window.location.href,
  );
  // Through Next's image optimizer, the address names the file it resizes
  const file = address.searchParams.get('url') ?? address.pathname;
  const image = new Image();
  image.src = file;
  await image.decode();
  return {width: image.naturalWidth, height: image.naturalHeight};
};
