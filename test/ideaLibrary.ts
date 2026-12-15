/**
 * Reads the Ideas Library drawing as a reader sees it at one moment: where
 * each part that moves is, how big, how much of it shows, and the parts that
 * stay. Parts are found by what they look like: the card by its number, the
 * spine and the gap by their place on the shelf, the red parts by their red,
 * Claude by its tile's colour. Places and sizes are in the drawing's own
 * units, to a tenth. The component tests call it on the drawing's SVG; the
 * e2e journeys pass it to the page, so it uses nothing from outside its own
 * body.
 */
export const readIdeaLibrary = (svg: SVGSVGElement) => {
  /** How see-through an element is as drawn: its own opacity times its parents' */
  const shownShare = (element: Element | undefined) => {
    if (!element) return 0;
    let share = 1;
    for (
      let current: Element | null = element;
      current && current !== svg.parentElement;
      current = current.parentElement
    ) {
      share *= Number(getComputedStyle(current).opacity);
    }
    return Math.round(share * 100) / 100;
  };
  // To a tenth, with no -0, which reads as a different place
  const round = (value: number) => Math.round(value * 10) / 10 || 0;
  /** A colour as the browser draws it, read off a stroke set to it */
  const colourOf = (value: string) => {
    const probe = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path',
    );
    probe.style.stroke = value;
    svg.appendChild(probe);
    const {stroke} = getComputedStyle(probe);
    probe.remove();
    return stroke;
  };
  const red = colourOf('var(--accent)');
  const faint = colourOf('var(--ink-faint)');
  const claudeTile = colourOf('var(--color-claude-tile)');
  const toDrawing = svg.getScreenCTM()!.inverse();
  /** Where an element is drawn, in the drawing's units, however it is moved, turned or scaled */
  const placeOf = (element: Element | undefined) => {
    if (!element) return null;
    const {left, top, right, bottom} = element.getBoundingClientRect();
    const topLeft = new DOMPoint(left, top).matrixTransform(toDrawing);
    const bottomRight = new DOMPoint(right, bottom).matrixTransform(toDrawing);
    return {
      left: round(topLeft.x),
      top: round(topLeft.y),
      right: round(bottomRight.x),
      bottom: round(bottomRight.y),
      x: round((topLeft.x + bottomRight.x) / 2),
      y: round((topLeft.y + bottomRight.y) / 2),
    };
  };
  /** How an element is turned and scaled on the drawing: its angle in degrees, and its scale across and down */
  const turnOf = (element: SVGGraphicsElement) => {
    const matrix = toDrawing.multiply(element.getScreenCTM()!);
    return {
      tilt: round((Math.atan2(matrix.b, matrix.a) * 180) / Math.PI),
      scaleX: Math.hypot(matrix.a, matrix.b),
      scaleY: Math.hypot(matrix.c, matrix.d),
    };
  };
  const all = <Kind extends Element>(selector: string) =>
    Array.from(svg.querySelectorAll<Kind>(selector));
  const textOf = (words: string) =>
    all<SVGTextElement>('text').find(text => text.textContent === words);
  const isDashed = (element: Element) =>
    getComputedStyle(element).strokeDasharray !== 'none';
  const inMotion = (element: Element) =>
    element.closest('g:has(> animateMotion)') !== null;
  /** How much of a text shows past the clip that types or writes it, from 0 to 1 */
  const writtenShare = (text: SVGTextElement | undefined) => {
    if (!text) return 0;
    const clip = text.getAttribute('clip-path');
    if (!clip) return 1;
    const id = clip.slice(clip.indexOf('#') + 1, clip.lastIndexOf(')'));
    const clipRect = svg.querySelector<SVGRectElement>(`[id="${id}"] rect`)!;
    const textBox = text.getBBox();
    const shown =
      clipRect.x.animVal.value + clipRect.width.animVal.value - textBox.x;
    return (
      Math.round(Math.max(0, Math.min(1, shown / textBox.width)) * 100) / 100
    );
  };

  // The card: the face its number is written on
  const number = textOf('NO. 043');
  const faceRects = number
    ? Array.from(
        number.parentElement!.querySelectorAll<SVGRectElement>(':scope > rect'),
      )
    : [];
  const [face, cardTag] = faceRects;
  const cardTurn = face ? turnOf(face) : null;

  // The tray: the shape drawn just before INBOX
  const trayFront = textOf('INBOX')?.previousElementSibling ?? undefined;
  const tray = placeOf(trayFront);

  // The gap and what stands in it: its dashed outline, the spine and the red outline round it
  const gapOutline = all<SVGRectElement>('rect').find(
    rect => isDashed(rect) && getComputedStyle(rect).stroke === faint,
  );
  const gapBox = gapOutline?.getBBox();
  const spine = all<SVGRectElement>('rect').find(rect => {
    if (!gapBox || rect === gapOutline || isDashed(rect)) return false;
    const {x, y, width, height} = rect.getBBox();
    return (
      x === gapBox.x &&
      y === gapBox.y &&
      width === gapBox.width &&
      height === gapBox.height
    );
  });
  const spineTag = spine?.nextElementSibling ?? undefined;
  const isRed = (element: Element | undefined) =>
    element !== undefined && getComputedStyle(element).fill === red;

  /**
   * Whether the tray's front hides the card's lower part: the card is drawn
   * through a mask whose tray-shaped cut-out is there, opaque, now
   */
  const isHiddenBelowTray = (card: Element | undefined) => {
    const masked = card?.closest('[mask]');
    const reference = masked?.getAttribute('mask');
    if (!reference || !trayFront) return false;
    const id = reference.slice(
      reference.indexOf('#') + 1,
      reference.lastIndexOf(')'),
    );
    const cutOut = Array.from(
      svg.querySelectorAll<SVGGraphicsElement>(`[id="${id}"] path`),
    ).find(shape => getComputedStyle(shape).fill === 'rgb(0, 0, 0)');
    if (!cutOut) return false;
    const {x, y, width, height} = cutOut.getBBox();
    const front = (trayFront as SVGGraphicsElement).getBBox();
    return (
      Number(getComputedStyle(cutOut).opacity) > 0.99 &&
      x === front.x &&
      y === front.y &&
      width === front.width &&
      height === front.height
    );
  };
  const foundOutline = all<SVGRectElement>('rect').find(
    rect => isDashed(rect) && getComputedStyle(rect).stroke === red,
  );

  // The red dots: the idea over my head, and the one that runs back to me
  const redDots = all<SVGCircleElement>('circle').filter(
    circle => getComputedStyle(circle).fill === red,
  );
  // Each dot is drawn over its glow, so the last red circle is the dot
  const ideaDot = redDots.findLast(circle => !inMotion(circle));
  const backDot = redDots.findLast(inMotion);
  const rays =
    ideaDot?.parentElement?.querySelector<SVGPathElement>('g path') ??
    undefined;
  const rayBox = rays?.getBBox();
  // The ring round me: a red circle drawn in a line
  const ring = all<SVGCircleElement>('circle').find(
    circle =>
      getComputedStyle(circle).stroke === red &&
      getComputedStyle(circle).fill === 'none',
  );
  const me = svg.querySelector('circle')!;

  // The plane: the sheet that flies, folded once it is wider than tall
  const sheet = all<SVGPathElement>('path').find(
    path => inMotion(path) && getComputedStyle(path).fill !== 'none',
  );
  const sheetBox = sheet?.getBBox();

  const claude = all<SVGRectElement>('rect').find(
    rect => getComputedStyle(rect).fill === claudeTile,
  );

  // The way back: the faint dashed line
  const wayBack = all<SVGPathElement>('path').find(
    path => isDashed(path) && getComputedStyle(path).stroke === faint,
  );

  // The search box: the box paper planes is typed into
  const query = textOf('paper planes');
  const searchBox =
    query?.parentElement?.querySelector(':scope > rect') ?? undefined;

  const {tilt = 0, scaleX = 0, scaleY = 0} = cardTurn ?? {};
  const cardShown = shownShare(face);
  const cardPlace = placeOf(face);
  /** The card in the tray: shown, its middle within the tray's mouth, its top edge above the tray's front */
  const isCardInTray = () => {
    if (cardShown < 0.5 || !tray || !cardPlace) return false;
    const {left, right, top} = tray;
    const {x, top: cardTop, bottom: cardBottom} = cardPlace;
    return x > left && x < right && cardTop < top && cardBottom > top;
  };

  return {
    card: {
      shown: cardShown,
      place: cardPlace,
      tilt,
      // Its size, in the drawing's units, as drawn
      width: face ? round(face.width.baseVal.value * scaleX) : 0,
      height: face ? round(face.height.baseVal.value * scaleY) : 0,
      written: writtenShare(number),
      tagShown: shownShare(cardTag),
      tagRed: isRed(cardTag),
      // The tray's front hiding its lower part, while it is in the tray
      hiddenBelowTray: isHiddenBelowTray(face),
    },
    cardInTray: isCardInTray(),
    tray,
    idea: {
      // How big it is to its full size: 0 while it isn't there
      scale: ideaDot ? round(turnOf(ideaDot).scaleX * 100) / 100 : 0,
      place: placeOf(ideaDot),
      raysShown: shownShare(rays),
      // The rays: how many strokes, and how far they reach across and down
      rayCount: (rays?.getAttribute('d')?.match(/M/g) ?? []).length,
      raysWidth: rayBox ? round(rayBox.width) : 0,
      raysHeight: rayBox ? round(rayBox.height) : 0,
    },
    plane: {
      shown: shownShare(sheet),
      place: placeOf(sheet),
      folded: sheetBox !== undefined && sheetBox.width > sheetBox.height + 2,
      tilt: sheet ? turnOf(sheet).tilt : 0,
    },
    claude: {shown: shownShare(claude), place: placeOf(claude)},
    spine: {
      shown: shownShare(spine),
      place: placeOf(spine),
      tagShown: shownShare(spineTag),
      tagRed: isRed(spineTag),
    },
    gap: {outlineShown: shownShare(gapOutline), place: placeOf(gapOutline)},
    found: {shown: shownShare(foundOutline), place: placeOf(foundOutline)},
    wayBack: {shown: shownShare(wayBack), place: placeOf(wayBack)},
    backDot: {shown: shownShare(backDot), place: placeOf(backDot)},
    ring: {shown: shownShare(ring), place: placeOf(ring)},
    me: placeOf(me),
    search: {
      shown: shownShare(searchBox),
      place: placeOf(searchBox),
      typed: writtenShare(query),
    },
  };
};

export type IdeaLibraryMoment = ReturnType<typeof readIdeaLibrary>;
