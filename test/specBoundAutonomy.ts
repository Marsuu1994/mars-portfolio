/**
 * Reads the Spec-Bound Autonomy drawing as a reader sees it at one moment:
 * each gate's lock and its colour, the red cross, the signals on the lines,
 * REDO's colour, the join's red ring, PROD's green ring and the harness's dashed box. The component tests call it on the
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
  /** A theme colour as the browser draws it, read off a stroke set to it */
  const colourOf = (variable: string) => {
    const probe = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path',
    );
    probe.style.stroke = `var(${variable})`;
    svg.appendChild(probe);
    const {stroke} = getComputedStyle(probe);
    probe.remove();
    return stroke;
  };
  const red = colourOf('--accent');
  const green = colourOf('--pass');
  // The drawing's ordinary colour: a firm line's, which a lock not yet tested and a signal are drawn in (drawing-lines GOLD-6)
  const line = colourOf('--line-strong');
  /** Whether an element carries the gold halo of a firm line */
  const glows = (element: Element) =>
    getComputedStyle(element).filter !== 'none';
  /** The one of several parts that shows on top: the last shown */
  const topShown = (parts: readonly Element[]) =>
    parts.filter(isShown).slice(-1)[0];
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
    const open = opened.length > 0 && opened.every(Boolean);
    const shackle = topShown(allShackles);
    const {stroke} = getComputedStyle(shackle);
    // The body the reader sees: its outline is the lock's colour too
    const shownBody = topShown(Array.from(lock.querySelectorAll('rect')));
    const {stroke: bodyStroke} = getComputedStyle(shownBody);
    const state = (() => {
      // The shackle and the body have to agree on the colour
      if (bodyStroke !== stroke) return 'other';
      if (open && stroke === green) return 'passed';
      if (!open && stroke === red) return 'failed';
      if (!open && stroke === line) return 'untested';
      return 'other';
    })();
    return {
      shackles: shackles.length,
      open,
      red: stroke === red,
      green: stroke === green,
      // Not yet tested, passed or failed, by its shackle and the colour of its shackle and body (spec SBA-3)
      state,
      // Whether the shackle and the body the reader sees each carry the gold halo
      halo: [glows(shackle), glows(shownBody)],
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
        // A signal of the build, rather than the spec's: it starts at the harness or past it
        build:
          (
            signal.parentElement as unknown as SVGGElement
          ).transform.baseVal.consolidate()!.matrix.e >=
          textOf('HARNESS').parentElement!.querySelector('rect')!.getBBox().x,
        inLine: getComputedStyle(dot).fill === line,
        // Whether the dot and its soft glow disc carry the gold halo
        glows: Array.from(signal.querySelectorAll('circle')).every(glows),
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

  // The drawing's lines: every path that isn't a lock, a cross, a signal or
  // a colour laid over a line for a while
  const lines = Array.from(svg.querySelectorAll('path')).filter(
    path =>
      !path.closest('g:has(> animate), g:has(> animateMotion)') &&
      !['UNIT', 'COMP', 'INT', 'E2E'].some(name =>
        textOf(name).parentElement!.contains(path),
      ),
  );
  // REDO's line, and its label: grey at rest, red while the build goes back
  const redoLines = Array.from(svg.querySelectorAll('path')).filter(
    path =>
      getComputedStyle(path).strokeDasharray !== 'none' &&
      !path.closest('g:has(> animateMotion)'),
  );
  const redoLabels = texts.filter(text => text.textContent === 'REDO');

  return {
    linesShown: lines.filter(path => shownShare(path) > 0.99).length,
    lineCount: lines.length,
    locks: Object.fromEntries(
      ['UNIT', 'COMP', 'INT', 'E2E'].map(name => [name, lockOf(name)]),
    ),
    signals,
    redoLineRed: getComputedStyle(topShown(redoLines)).stroke === red,
    redoLabelRed: getComputedStyle(topShown(redoLabels)).fill === red,
    joinRing: shownShare(lastPartOf('&')),
    joinRingRed: getComputedStyle(lastPartOf('&')).stroke === red,
    prodRing: shownShare(lastPartOf('PROD')),
    prodRingGreen: getComputedStyle(lastPartOf('PROD')).stroke === green,
    harnessDashOffset: parseFloat(getComputedStyle(dashedBox).strokeDashoffset),
  };
};

export type DrawingMoment = ReturnType<typeof readDrawing>;
