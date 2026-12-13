/**
 * Reads the Spec-Bound Autonomy drawing as a reader sees it at one moment:
 * each gate's lock, the red cross, the signals on the lines, the two red
 * rings and the harness's dashed box. The component tests call it on the
 * drawing's SVG; the e2e journeys pass it to the page, so it uses nothing
 * from outside its own body.
 */
export const readDrawing = (svg: SVGSVGElement) => {
  /** How see-through an element is as drawn: its own opacity times its parents' */
  const shownShare = (element: Element) => {
    let share = 1;
    for (
      let current: Element | null = element;
      current && current !== svg.parentElement;
      current = current.parentElement
    ) {
      share *= Number(getComputedStyle(current).opacity);
    }
    return share;
  };
  const isShown = (element: Element) => shownShare(element) > 0.5;
  const texts = Array.from(svg.querySelectorAll('text'));
  const textOf = (words: string) =>
    texts.find(text => text.textContent === words)!;
  // The drawing's red, as REDO is written in
  const red = getComputedStyle(textOf('REDO')).fill;
  /** A point on the screen, in the drawing's own units */
  const toDrawing = (clientX: number, clientY: number) => {
    const point = new DOMPoint(clientX, clientY).matrixTransform(
      svg.getScreenCTM()!.inverse(),
    );
    // To a tenth of a unit: what a reader could ever tell apart
    return {x: Math.round(point.x * 10) / 10, y: Math.round(point.y * 10) / 10};
  };

  const lockOf = (name: string) => {
    const gate = textOf(name).parentElement!;
    const lock = gate.querySelector(':scope > g')!;
    const body = lock.querySelector('rect')!.getBBox();
    const allShackles = Array.from(lock.querySelectorAll('path'));
    const shackles = allShackles.filter(isShown);
    const opened = shackles.map(shackle => {
      // Its right foot: in the body when shut, out of it when open
      const foot = (shackle as SVGPathElement).getPointAtLength(
        (shackle as SVGPathElement).getTotalLength(),
      );
      return foot.y < body.y - 0.5;
    });
    return {
      shackles: shackles.length,
      open: opened.length > 0 && opened.every(Boolean),
      red: shackles.some(shackle => getComputedStyle(shackle).stroke === red),
      // A shackle neither shown nor hidden: one fading between the two
      halfShown: allShackles.some(shackle => {
        const share = shownShare(shackle);
        return share > 0.01 && share < 0.99;
      }),
      crossShown: Array.from(gate.querySelectorAll(':scope > path')).some(
        isShown,
      ),
    };
  };

  const signals = Array.from(svg.querySelectorAll('animateMotion'))
    .map((motion, index) => ({signal: motion.parentElement!, index}))
    .filter(({signal}) => isShown(signal))
    .map(({signal, index}) => {
      const dot = signal.querySelector('circle:last-of-type')!;
      const {left, top, width, height} = dot.getBoundingClientRect();
      return {
        // Which signal it is, the same in every moment
        index,
        ...toDrawing(left + width / 2, top + height / 2),
        red: getComputedStyle(dot).fill === red,
        // What the reader sees at its centre: the dot, or a part drawn over it
        inSight: (() => {
          const hit = document.elementFromPoint(
            left + width / 2,
            top + height / 2,
          );
          return hit !== null && signal.contains(hit);
        })(),
      };
    });

  const lastPartOf = (words: string) =>
    textOf(words).parentElement!.lastElementChild!;
  const harness = textOf('HARNESS').parentElement!;
  const [, dashedBox] = Array.from(harness.querySelectorAll(':scope > rect'));

  // The drawing's lines: every path that isn't a lock, a cross or a signal
  const lines = Array.from(svg.querySelectorAll('path')).filter(
    path =>
      !Array.from(svg.querySelectorAll('animateMotion')).some(motion =>
        motion.parentElement!.contains(path),
      ) &&
      !['UNIT', 'COMP', 'INT', 'E2E'].some(name =>
        textOf(name).parentElement!.contains(path),
      ),
  );

  return {
    linesShown: lines.filter(path => shownShare(path) > 0.99).length,
    lineCount: lines.length,
    locks: Object.fromEntries(
      ['UNIT', 'COMP', 'INT', 'E2E'].map(name => [name, lockOf(name)]),
    ),
    signals,
    joinRing: shownShare(lastPartOf('&')),
    joinRingRed: getComputedStyle(lastPartOf('&')).stroke === red,
    prodRing: shownShare(lastPartOf('PROD')),
    prodRingRed: getComputedStyle(lastPartOf('PROD')).stroke === red,
    harnessDashOffset: parseFloat(getComputedStyle(dashedBox).strokeDashoffset),
  };
};

export type DrawingMoment = ReturnType<typeof readDrawing>;
