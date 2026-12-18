// Spec: design/specs/work-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {EARLIER_JOBS, EARLIER_LABEL, WORK_TAGLINE} from '@/content/workSection';
import {
  isPhone,
  nextFrames,
  renderHomePage,
  resolveColour,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';
import {
  banners,
  boxParts,
  displayBox,
  pressViewMore,
} from '../../../../test/component/displayBox';
import {mostMotionsDuring} from '../../../../test/component/productSection';
import {resizeToWideDesktop} from '../../../../test/component/wideDesktop';

const [, , , WORK] = SECTIONS;

/** The three boxes' names, top to bottom, as the spec writes them (SEC-9) */
const BOX_NAMES = [
  'App - Risk Dashboard',
  'Systems - Email V2',
  'Platform - Commerce Center',
];

/** The three stages' heads, top to bottom, as the spec writes them (STG-1) */
const STAGE_HEADS = [
  {
    role: 'Junior Software Engineer',
    team: 'WePay · Internal Experience',
    months: 'Sep 2021 – Oct 2022',
  },
  {
    role: 'Senior Software Engineer',
    team: 'WePay · Partner Experience',
    months: 'Oct 2022 – Aug 2023',
  },
  {
    role: 'Lead Software Engineer',
    team: 'Chase · Portal Experience',
    months: 'Aug 2023 – Oct 2025',
  },
];

/** The two earlier jobs, as the spec writes them (ERL-3) */
const JOBS = [
  {name: 'Cerner Corporation', years: '2021', role: 'Software Engineer'},
  {
    name: 'Lexury Auto Collection',
    years: '2020 – 2021',
    role: 'Marketing Research Analyst',
  },
];

const EMPLOYER_NAME = 'JPMorgan Chase';
const EMPLOYER_YEARS = '2021 – 2025';
const TAGLINE = 'Three chapters in learning to zoom out.';

const boxOf = (element: Element) => element.getBoundingClientRect();
const middleOf = (element: Element) => {
  const {left, width} = boxOf(element);
  return left + width / 2;
};
const verticalMiddleOf = (element: Element) => {
  const {top, height} = boxOf(element);
  return top + height / 2;
};
const boxElement = (name: string) => displayBox(name).element() as HTMLElement;
const byText = (text: string) =>
  page.getByText(text, {exact: true}).element() as HTMLElement;

/** The section's content, as wide as its title's header */
const contentOf = () =>
  sectionTitle(WORK).element().closest('header') as HTMLElement;

/** Each line of words an element shows, where it sits on the screen */
const linesOf = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return Array.from(range.getClientRects()).filter(rect => rect.width > 0);
};
/** The words an element shows, as one box around all their lines */
const wordsOf = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
};
const expectLinesCentredOn = (element: Element, middle: number) => {
  for (const line of linesOf(element)) {
    expect(Math.abs(line.left + line.width / 2 - middle)).toBeLessThan(2);
  }
};
const expectLinesOnTheLeftOf = (element: Element, left: number) => {
  for (const line of linesOf(element)) {
    expect(Math.abs(line.left - left)).toBeLessThan(1);
  }
};

/** The employer label's parts, left to right: the WePay logo, the dot, the Chase mark, the name and the years */
const employerParts = () => {
  const wepay = page.getByRole('img', {name: 'WePay'}).element();
  const chase = page.getByRole('img', {name: 'Chase'}).element();
  const name = byText(EMPLOYER_NAME);
  const years = byText(EMPLOYER_YEARS);
  return {wepay, dot: wepay.nextElementSibling!, chase, name, years};
};
/** The whole employer label: what holds its name and its years */
const employerLabel = () => {
  const {name, years} = employerParts();
  let label = name.parentElement!;
  while (!label.contains(years)) label = label.parentElement!;
  return label;
};

/** A stage, by the name of the box it holds: its head, its bio and its box */
const stageOf = (name: string) => boxElement(name).parentElement as HTMLElement;
const stageParts = (name: string) => {
  const stage = stageOf(name);
  const [head, bio, box] = Array.from(stage.children) as HTMLElement[];
  const [headLine, months] = Array.from(head.children) as HTMLElement[];
  const [role, team] = Array.from(headLine.children) as HTMLElement[];
  return {stage, head, bio, box, role, team, months};
};
const stages = () => BOX_NAMES.map(stageOf);

/** What a reader sees between each two stages */
const shownBetweenStages = () =>
  stages()
    .slice(0, -1)
    .map((stage, index) => {
      const shown: Element[] = [];
      let element = stage.nextElementSibling;
      while (element && element !== stages()[index + 1]) {
        if (element.getClientRects().length > 0) shown.push(element);
        element = element.nextElementSibling;
      }
      return shown;
    });
const levelArrows = () => shownBetweenStages().flat() as SVGSVGElement[];

/** Earlier's label and its two jobs, each with its parts */
const earlierLabel = () => byText(EARLIER_LABEL);
const earlierJobs = () =>
  Array.from(earlierLabel().nextElementSibling!.children) as HTMLElement[];
const jobParts = (job: HTMLElement) => {
  const [nameLine, role, description] = Array.from(
    job.children,
  ) as HTMLElement[];
  const [name, years] = Array.from(nameLine.children) as HTMLElement[];
  return {name, years, role, description};
};

/** The figure a box shows at this width: its drawing that is displayed */
const shownFigure = (name: string) => {
  const [, picture] = boxParts(name);
  const shown = Array.from(
    picture.querySelectorAll<SVGSVGElement>('svg[role="img"]'),
  ).filter(svg => svg.getClientRects().length > 0);
  expect(shown).toHaveLength(1);
  return shown[0];
};

const expectNotCut = (paragraph: HTMLElement) => {
  const {textOverflow, webkitLineClamp} = getComputedStyle(paragraph);
  expect(textOverflow).not.toBe('ellipsis');
  expect(['none', '']).toContain(webkitLineClamp);
  expect(paragraph.scrollHeight).toBeLessThanOrEqual(
    paragraph.clientHeight + 1,
  );
};

describe('work section', () => {
  beforeEach(async () => {
    await renderHomePage();
  });

  it('work-section:SEC-8 the section shows its title, the employer label, the tagline, the three stages and Earlier with the two earlier jobs, from top to bottom, with nothing between the title and the employer label', () => {
    const section = sectionOf(WORK);
    const title = sectionTitle(WORK).element();
    const label = employerLabel();
    const tagline = byText(WORK_TAGLINE);
    const parts = [
      title,
      label,
      tagline,
      ...stages(),
      earlierLabel(),
      ...earlierJobs(),
    ];
    for (const part of parts) expect(section.contains(part)).toBe(true);
    expect(earlierJobs()).toHaveLength(2);
    const boxes = parts.map(boxOf);
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom - 0.5);
    }
    // Nothing shows between the title and the employer label
    const titleBottom = boxOf(title).bottom;
    const labelTop = boxOf(label).top;
    const between = Array.from(section.querySelectorAll('*')).filter(
      element => {
        if (element.contains(title) || element.contains(label)) return false;
        const {top, bottom, height} = boxOf(element);
        return height > 0 && top >= titleBottom && bottom <= labelTop;
      },
    );
    expect(between).toEqual([]);
  });

  it('work-section:SEC-9 work-section:SEC-9-1 work-section:SEC-9-2 work-section:SEC-9-3 the three boxes are App - Risk Dashboard, Systems - Email V2 and Platform - Commerce Center, each name on its seal strip, with nothing at the strip right end', () => {
    const regions = Array.from(
      sectionOf(WORK).querySelectorAll('[role="region"]'),
    );
    expect(regions).toEqual(BOX_NAMES.map(boxElement));
    for (const name of BOX_NAMES) {
      const [strip] = boxParts(name);
      const [, nameLabel, ...rest] = Array.from(strip.children);
      expect(nameLabel.textContent).toBe(name);
      expect(rest).toEqual([]);
      expect(strip.textContent).toBe(name);
    }
  });

  it('work-section:SEC-10 work-section:SEC-10-1 work-section:SEC-10-2 each stage is wider than the one above and the last is as wide as the content, its head, bio and box as wide as it: on desktop all on the left, about two thirds and four fifths; on a phone all centred, about seven tenths and a little under nine tenths', () => {
    const content = boxOf(contentOf());
    for (const name of BOX_NAMES) {
      const {stage, head, bio, box} = stageParts(name);
      const width = boxOf(stage).width;
      for (const part of [head, bio, box]) {
        expect(Math.abs(boxOf(part).width - width)).toBeLessThan(1);
      }
      if (isPhone()) {
        expect(
          Math.abs(middleOf(stage) - (content.left + content.width / 2)),
        ).toBeLessThan(1);
      } else {
        expect(Math.abs(boxOf(stage).left - content.left)).toBeLessThan(1);
      }
    }
    const [first, second, last] = stages().map(stage => boxOf(stage).width);
    expect(Math.abs(last - content.width)).toBeLessThan(1);
    const firstShare = first / content.width;
    const secondShare = second / content.width;
    expect(secondShare).toBeGreaterThan(firstShare);
    expect(secondShare).toBeLessThan(1);
    if (isPhone()) {
      expect(firstShare).toBeGreaterThan(0.67);
      expect(firstShare).toBeLessThan(0.75);
      expect(secondShare).toBeGreaterThan(0.83);
      expect(secondShare).toBeLessThan(0.89);
    } else {
      expect(firstShare).toBeGreaterThan(0.6);
      expect(firstShare).toBeLessThan(0.7);
      expect(secondShare).toBeGreaterThan(0.77);
      expect(secondShare).toBeLessThan(0.85);
    }
  });

  it('work-section:SEC-11 work-section:SEC-11-1 work-section:SEC-11-2 between each two stages, nothing but a level arrow down from the middle of the upper box bottom edge to the next stage head: under the upper box on desktop, moving right as the boxes widen; in the middle of the section on a phone', () => {
    const between = shownBetweenStages();
    expect(between).toHaveLength(2);
    const red = resolveColour('var(--accent)');
    const content = boxOf(contentOf());
    const shaftMiddles: number[] = [];
    between.forEach((shown, index) => {
      // Nothing else is between the two stages
      expect(shown).toHaveLength(1);
      const [arrow] = shown;
      const upperBox = boxOf(boxElement(BOX_NAMES[index]));
      const lowerHead = boxOf(stageParts(BOX_NAMES[index + 1]).head);
      expect(Math.abs(boxOf(arrow).top - upperBox.bottom)).toBeLessThan(1);
      expect(Math.abs(boxOf(arrow).bottom - lowerHead.top)).toBeLessThan(1);
      const [shaft, head] = Array.from(arrow.querySelectorAll('path'));
      const shaftBox = boxOf(shaft);
      const shaftMiddle = shaftBox.left + shaftBox.width / 2;
      shaftMiddles.push(shaftMiddle);
      expect(
        Math.abs(shaftMiddle - (upperBox.left + upperBox.width / 2)),
      ).toBeLessThan(1);
      if (isPhone()) {
        expect(
          Math.abs(shaftMiddle - (content.left + content.width / 2)),
        ).toBeLessThan(1);
      }
      expect(shaftBox.height).toBeGreaterThan(boxOf(arrow).height * 0.8);
      const {
        stroke: colour,
        strokeWidth,
        strokeDasharray,
      } = getComputedStyle(shaft);
      expect(colour).toBe(red);
      expect(parseFloat(strokeWidth)).toBe(1);
      expect(strokeDasharray).not.toBe('none');
      // The head's tip is its lowest point: it points down
      const length = head.getTotalLength();
      const tip = head.getPointAtLength(length / 2);
      expect(tip.y).toBeGreaterThan(head.getPointAtLength(0).y);
      expect(tip.y).toBeGreaterThan(head.getPointAtLength(length).y);
      expect(getComputedStyle(head).stroke).toBe(red);
    });
    if (!isPhone()) {
      const [firstMiddle, secondMiddle] = shaftMiddles;
      expect(secondMiddle).toBeGreaterThan(firstMiddle);
    }
  });

  it('work-section:EMP-1 work-section:EMP-1-1 work-section:EMP-1-2 the employer label shows the WePay logo, a plain round dot, the Chase mark and JPMorgan Chase, then 2021 – 2025 in small type: on desktop one line on the left; on a phone two centred lines, the years on the second', () => {
    const {wepay, dot, chase, name, years} = employerParts();
    expect(name.textContent).toBe(EMPLOYER_NAME);
    expect(years.textContent).toBe(EMPLOYER_YEARS);
    const firstLine = [wepay, dot, chase, name];
    for (let i = 1; i < firstLine.length; i++) {
      expect(boxOf(firstLine[i]).left).toBeGreaterThanOrEqual(
        boxOf(firstLine[i - 1]).right,
      );
    }
    // A plain round dot, bigger than a small-type dot, whose ink is about 2px across
    const dotBox = boxOf(dot);
    expect(dot.textContent).toBe('');
    expect(dotBox.width).toBeGreaterThanOrEqual(5);
    expect(Math.abs(dotBox.width - dotBox.height)).toBeLessThan(0.5);
    // Its corners rounded at least half its width: a circle
    expect(
      parseFloat(getComputedStyle(dot).borderRadius),
    ).toBeGreaterThanOrEqual(dotBox.width / 2);
    // Small type: smaller than the name
    expect(parseFloat(getComputedStyle(years).fontSize)).toBeLessThan(
      parseFloat(getComputedStyle(name).fontSize) * 0.7,
    );
    const content = boxOf(contentOf());
    if (isPhone()) {
      expect(boxOf(years).top).toBeGreaterThanOrEqual(boxOf(name).bottom);
      const lineMiddle = (boxOf(wepay).left + boxOf(name).right) / 2;
      const contentMiddle = content.left + content.width / 2;
      expect(Math.abs(lineMiddle - contentMiddle)).toBeLessThan(1);
      expect(Math.abs(middleOf(years) - contentMiddle)).toBeLessThan(1);
    } else {
      for (const part of [...firstLine, years]) {
        expect(
          Math.abs(verticalMiddleOf(part) - verticalMiddleOf(name)),
        ).toBeLessThan(4);
      }
      expect(boxOf(years).left).toBeGreaterThan(boxOf(name).right);
      expect(Math.abs(boxOf(wepay).left - content.left)).toBeLessThan(1);
    }
  });

  it('work-section:EMP-2 the WePay logo and the Chase mark are about as tall as the name, on the middle of its line', () => {
    const {wepay, chase, name} = employerParts();
    const nameSize = parseFloat(getComputedStyle(name).fontSize);
    for (const logo of [wepay, chase]) {
      const ratio = boxOf(logo).height / nameSize;
      expect(ratio).toBeGreaterThan(0.9);
      expect(ratio).toBeLessThan(1.6);
      expect(
        Math.abs(verticalMiddleOf(logo) - verticalMiddleOf(name)),
      ).toBeLessThan(1);
    }
  });

  it('work-section:TAG-1 work-section:TAG-1-1 work-section:TAG-1-2 the tagline reads Three chapters in learning to zoom out., under the employer label and above the first stage: on desktop on the left, on a phone centred', () => {
    const tagline = byText(TAGLINE);
    expect(boxOf(tagline).top).toBeGreaterThanOrEqual(
      boxOf(employerLabel()).bottom,
    );
    expect(boxOf(tagline).bottom).toBeLessThanOrEqual(boxOf(stages()[0]).top);
    const content = boxOf(contentOf());
    if (isPhone()) {
      expectLinesCentredOn(tagline, content.left + content.width / 2);
    } else {
      expectLinesOnTheLeftOf(tagline, content.left);
    }
  });

  it('work-section:STG-1 work-section:STG-1-1 work-section:STG-1-2 work-section:STG-1-3 the three stages, oldest first, show their role, team and months', () => {
    const heads = BOX_NAMES.map(name => {
      const {role, team, months} = stageParts(name);
      return {
        role: role.textContent,
        // The dot before the team on desktop isn't part of it
        team: team.textContent!.replace(/^· /, ''),
        months: months.textContent,
      };
    });
    expect(heads).toEqual(STAGE_HEADS);
  });

  it('work-section:STG-2 work-section:STG-2-1 work-section:STG-2-2 each stage shows its head, its bio and its box, the role bold, the team lighter grey, the months small on a line under them: on desktop on the left, the role and team on one line with a dot; on a phone three centred lines with no dot, the bio centred and the box text on the left', () => {
    const inkMuted = resolveColour('var(--ink-muted)');
    for (const name of BOX_NAMES) {
      const {stage, head, bio, box, role, team, months} = stageParts(name);
      expect(boxOf(head).bottom).toBeLessThanOrEqual(boxOf(bio).top);
      expect(boxOf(bio).bottom).toBeLessThanOrEqual(boxOf(box).top);
      expect(Number(getComputedStyle(role).fontWeight)).toBeGreaterThanOrEqual(
        600,
      );
      expect(getComputedStyle(team).color).toBe(inkMuted);
      expect(getComputedStyle(role).color).not.toBe(inkMuted);
      expect(parseFloat(getComputedStyle(months).fontSize)).toBeLessThan(
        parseFloat(getComputedStyle(role).fontSize) * 0.7,
      );
      expect(boxOf(months).top).toBeGreaterThanOrEqual(
        Math.max(boxOf(role).bottom, wordsOf(team).bottom) - 0.5,
      );
      const stageBox = boxOf(stage);
      if (isPhone()) {
        expect(wordsOf(team).top).toBeGreaterThanOrEqual(
          wordsOf(role).bottom - 0.5,
        );
        expect(team.innerText.trim().startsWith('·')).toBe(false);
        const middle = stageBox.left + stageBox.width / 2;
        for (const line of [role, team, months, bio]) {
          expectLinesCentredOn(line, middle);
        }
      } else {
        expect(Math.abs(wordsOf(team).top - wordsOf(role).top)).toBeLessThan(4);
        expect(team.innerText.trim().startsWith('·')).toBe(true);
        expect(Math.abs(wordsOf(role).left - stageBox.left)).toBeLessThan(1);
        expect(Math.abs(wordsOf(months).left - stageBox.left)).toBeLessThan(1);
        expectLinesOnTheLeftOf(bio, stageBox.left);
      }
      // The box's own text stays on the left on both widths
      const description = box.querySelector('p')!;
      expectLinesOnTheLeftOf(description, boxOf(description).left);
    }
  });

  it('work-section:STG-3 Internal Experience holds the App box, Partner Experience the Systems box and Portal Experience the Platform box', () => {
    const teams = [
      'Internal Experience',
      'Partner Experience',
      'Portal Experience',
    ];
    teams.forEach((team, index) => {
      const stage = stageOf(BOX_NAMES[index]);
      expect(stageParts(BOX_NAMES[index]).team.textContent).toContain(team);
      expect(stage.querySelectorAll('[role="region"]')).toHaveLength(1);
    });
  });

  it('work-section:STG-4 a stage bio is one paragraph of two sentences, each ending with a full stop, never cut short', () => {
    for (const name of BOX_NAMES) {
      const {bio} = stageParts(name);
      expect(bio.tagName).toBe('P');
      const text = bio.textContent!;
      expect(text.endsWith('.')).toBe(true);
      expect(text.split(/\.\s/)).toHaveLength(2);
      expectNotCut(bio);
    }
  });

  it('work-section:ERL-1 work-section:ERL-1-1 work-section:ERL-1-2 under the last stage, after a gap wider than between two stages, the small label Earlier sits above the two jobs: on desktop on the left, on a phone centred', () => {
    const label = earlierLabel();
    expect(label.textContent).toBe('Earlier');
    const [first, second, last] = stages().map(boxOf);
    const stageGap = second.top - first.bottom;
    expect(Math.abs(last.top - second.bottom - stageGap)).toBeLessThan(1);
    expect(boxOf(label).top - last.bottom).toBeGreaterThan(stageGap);
    for (const job of earlierJobs()) {
      expect(boxOf(job).top).toBeGreaterThanOrEqual(boxOf(label).bottom);
    }
    expect(parseFloat(getComputedStyle(label).fontSize)).toBeLessThan(13);
    const content = boxOf(contentOf());
    if (isPhone()) {
      expectLinesCentredOn(label, content.left + content.width / 2);
    } else {
      expectLinesOnTheLeftOf(label, content.left);
    }
  });

  it('work-section:ERL-2 work-section:ERL-2-1 work-section:ERL-2-2 Cerner then Lexury: one to a row on desktop and a phone, each as wide as the content; two to a row of the same width on a wide desktop, Cerner on the left', async () => {
    const jobNames = () =>
      earlierJobs().map(job => jobParts(job).name.textContent);
    expect(jobNames()).toEqual(JOBS.map(({name}) => name));
    const expectOneToARow = () => {
      const content = boxOf(contentOf());
      const [cerner, lexury] = earlierJobs().map(boxOf);
      expect(lexury.top).toBeGreaterThanOrEqual(cerner.bottom);
      for (const job of [cerner, lexury]) {
        expect(Math.abs(job.left - content.left)).toBeLessThan(1);
        expect(Math.abs(job.width - content.width)).toBeLessThan(1);
      }
    };
    expectOneToARow();
    if (isPhone()) return;
    await resizeToWideDesktop();
    await expect
      .poll(() => {
        const [cerner, lexury] = earlierJobs().map(boxOf);
        return [
          lexury.top === cerner.top,
          lexury.left > cerner.right,
          Math.abs(lexury.width - cerner.width) < 1,
        ];
      })
      .toEqual([true, true, true]);
  });

  it('work-section:ERL-3 work-section:ERL-3-1 work-section:ERL-3-2 each earlier job shows its name in bold with its years in small type, its role, and its description in one paragraph never cut short', () => {
    earlierJobs().forEach((job, index) => {
      const {name, years, role, description} = jobParts(job);
      expect({
        name: name.textContent,
        years: years.textContent,
        role: role.textContent,
      }).toEqual(JOBS[index]);
      expect(Number(getComputedStyle(name).fontWeight)).toBeGreaterThanOrEqual(
        600,
      );
      expect(parseFloat(getComputedStyle(years).fontSize)).toBeLessThan(
        parseFloat(getComputedStyle(name).fontSize) * 0.7,
      );
      expect(description.textContent).toBe(EARLIER_JOBS[index].description);
      expect(boxOf(name).bottom).toBeLessThanOrEqual(boxOf(role).top + 0.5);
      expect(boxOf(role).bottom).toBeLessThanOrEqual(
        boxOf(description).top + 0.5,
      );
      expect(description.tagName).toBe('P');
      expectNotCut(description);
    });
  });

  it('work-section:ERL-4 work-section:ERL-4-1 work-section:ERL-4-2 on desktop the years follow the name on its line, the role and description on the left; on a phone the name and years are two lines, and everything is centred', () => {
    for (const job of earlierJobs()) {
      const {name, years, role, description} = jobParts(job);
      const jobBox = boxOf(job);
      if (isPhone()) {
        expect(boxOf(years).top).toBeGreaterThanOrEqual(boxOf(name).bottom);
        const middle = jobBox.left + jobBox.width / 2;
        for (const part of [name, years, role, description]) {
          expectLinesCentredOn(part, middle);
        }
      } else {
        expect(boxOf(years).left).toBeGreaterThan(boxOf(name).right);
        expect(boxOf(years).top).toBeLessThan(boxOf(name).bottom);
        expect(boxOf(years).bottom).toBeGreaterThan(boxOf(name).top);
        for (const part of [name, role, description]) {
          expectLinesOnTheLeftOf(part, jobBox.left);
        }
      }
    }
  });

  it('work-section:ERL-5 an earlier job has no box, no picture, no logo and no View more: only its words', () => {
    for (const job of earlierJobs()) {
      expect(
        job.querySelectorAll('[role="region"], svg, img, button, a'),
      ).toHaveLength(0);
      expect(job.textContent).not.toContain('View more');
    }
  });

  it('work-section:FIG-1 each box picture is its complexity figure, as wide as the box, with no peek of another drawing', () => {
    for (const name of BOX_NAMES) {
      const [, picture] = boxParts(name);
      const figure = shownFigure(name);
      expect(Math.abs(boxOf(figure).width - boxOf(picture).width)).toBeLessThan(
        1,
      );
      expect(Math.abs(boxOf(figure).left - boxOf(picture).left)).toBeLessThan(
        1,
      );
      expect(picture.querySelectorAll('button, a')).toHaveLength(0);
    }
  });

  it('work-section:SEC-5 View more on each of the three boxes shows the Coming soon banner', async () => {
    for (const name of BOX_NAMES) {
      pressViewMore(name);
      await expect.poll(() => banners().length).toBe(1);
      await expect.poll(() => banners().length, {timeout: 3000}).toBe(0);
    }
  });

  it('work-section:MO-3 nothing in Work moves on its own: the employer label, the stages, the level arrows, the figures and the earlier jobs are already there as the section scrolls into view', async () => {
    const section = sectionOf(WORK);
    const motions = mostMotionsDuring(section, 1000);
    section.scrollIntoView({behavior: 'instant'});
    await nextFrames(1);
    for (const element of [
      employerLabel(),
      ...stages(),
      ...levelArrows(),
      ...BOX_NAMES.map(shownFigure),
      ...earlierJobs(),
    ]) {
      const {opacity, transform, visibility} = getComputedStyle(element);
      expect([opacity, transform, visibility]).toEqual([
        '1',
        'none',
        'visible',
      ]);
    }
    expect(await motions).toBe(0);
  });

  it('work-section:R3 only View more can be pressed: clicking the employer label, its logos, a stage head or bio, a level arrow, a figure or an earlier job does nothing', async () => {
    const {wepay, chase} = employerParts();
    const addressAtRest = window.location.href;
    const targets = [
      employerLabel(),
      wepay,
      chase,
      ...BOX_NAMES.flatMap(name => {
        const {head, bio} = stageParts(name);
        return [head, bio];
      }),
      ...levelArrows(),
      ...BOX_NAMES.map(shownFigure),
      ...earlierJobs(),
    ];
    for (const target of targets) {
      target.scrollIntoView({block: 'center', behavior: 'instant'});
      await nextFrames(2);
      const scrollAtRest = window.scrollY;
      await userEvent.click(target);
      await nextFrames(10);
      expect(banners()).toHaveLength(0);
      expect(window.location.href).toBe(addressAtRest);
      expect(Math.abs(window.scrollY - scrollAtRest)).toBeLessThan(2);
    }
  });
});
