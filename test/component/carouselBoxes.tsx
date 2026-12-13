/**
 * Boxes with more than one case, for the display box carousel's component
 * tests: no section on the home page holds more than one case today, so the
 * tests render these instead, in the grid the sections use.
 */
import {render} from 'vitest-browser-react';
import {boxCasesOf} from '@/components/site/sections/boxCases';
import {BoxGrid} from '@/components/ui/display-box/BoxGrid';
import {ComingSoonBanner} from '@/components/ui/display-box/ComingSoonBanner';
import {DisplayBox} from '@/components/ui/display-box/DisplayBox';
import {Fireworks} from '@/components/ui/fireworks/Fireworks';
import {Sheet} from '@/components/ui/page-frame/Sheet';
import type {DisplayCase} from '@/content/displayCase';
import {Drawing} from '@/content/drawings';

/** Long enough to be cut at two lines, even across a desktop window */
const LONG_DESCRIPTION =
  'A longer description of this case, to show the limit. Past two lines it is cut with an ellipsis, so every case keeps the same box height. It goes on well past what two lines hold across the widest box, so that on every screen the box has to cut it, and the last of it never shows at all';
const SHORT_DESCRIPTION = 'A short one';

/** A box's three cases: a usual description, then the long one, then the short one */
const casesOf = (name: string): DisplayCase[] => [
  {
    title: `${name} case 1`,
    description: 'A first case, with a description of a usual length',
    drawing: Drawing.AgenticWorkflow,
    drawingLabel: `${name}: the first drawing`,
  },
  {
    title: `${name} case 2`,
    description: LONG_DESCRIPTION,
    drawing: Drawing.ThreeKindsOfWork,
    drawingLabel: `${name}: the second drawing`,
  },
  {
    title: `${name} case 3`,
    description: SHORT_DESCRIPTION,
    drawing: Drawing.SpecToPreview,
    drawingLabel: `${name}: the third drawing`,
  },
];

/** The boxes, by the name on their seal strip, each with its three cases */
export const CAROUSEL_BOXES = ['Design', 'Engineering'].map(name => ({
  name,
  cases: casesOf(name),
}));

/**
 * Render the boxes as a page shows them: on the sheet, with the fireworks
 * around it, one to a row with a section's margins at the sides, under the
 * Coming soon banner their View more needs.
 */
export const renderCarouselBoxes = () =>
  render(
    <ComingSoonBanner>
      <Fireworks />
      <Sheet>
        <div className="gutter-4 py-20 sheet:px-14">
          <BoxGrid>
            {CAROUSEL_BOXES.map(({name, cases}) => (
              <DisplayBox key={name} name={name} cases={boxCasesOf(cases)} />
            ))}
          </BoxGrid>
        </div>
      </Sheet>
    </ComingSoonBanner>,
  );
