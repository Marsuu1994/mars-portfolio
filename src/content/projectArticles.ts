import {
  ArticleBlockKind,
  type CaseArticle,
  code,
  heading,
  list,
  paragraph,
  quote,
} from './article';
import {DemoVersion, PRODUCT_DEMO} from './productSection';
import {ProjectId} from './projectsSection';

/*
 * The projects' articles. Each takes its title and lede from its project's
 * box, and tells what the owner has told about the project, and what its
 * repo's specs and spikes say. Diary to Paint is told
 * as working end to end, Ideas Library as a concept and Lets Cook as a
 * story, as the owner asked.
 */

const PORTFOLIO: CaseArticle = {
  heroCaption:
    'This site: a sheet on a desk, with its header, a display box and the rail',
  body: [
    paragraph(
      'This site is a portfolio, but it’s also a second product built the way I build Mars Workbench. I didn’t start it from a blank repo. I started it from the harness I already had: the rules, the skills, the review agents and the checks that let an AI agent do most of the building while I decide what gets built.',
    ),
    heading('One harness, two repos'),
    paragraph(
      'The harness came over from the Workbench repo as a copy, and every file that came over says so at its top, naming the commit it came from. At its centre is one rulebook, `AGENTS.md`, that every agent session reads before it starts. It holds the rules every task needs, and an index of where the rest live:',
    ),
    code(
      'AGENTS.md › Where the rules live',
      '| Before you edit…          | Read first                    |\n| a test                    | test/README.md                |\n| a spike                   | design/spike/README.md        |\n| a spec                    | design/specs/README.md        |\n| a theme, a colour         | design/design-language/themes.md |\n| a drawing                 | src/components/site/drawings/README.md |',
    ),
    paragraph(
      'Around the rulebook sit the same pieces as in the app: skills that walk a design, a spec and a build, reviewer agents that read a change with fresh eyes before it’s pushed, and CI checks. The one I lean on most is `check:spec`: every item in a page’s spec has to be held by a test that names it, or the build fails.',
    ),
    heading('A copy drifts'),
    paragraph(
      'Copying worked, until it didn’t. Each time the Workbench harness got better, I ported the change by hand, and each port missed something. Then the npm version Vercel installs changed, and both repos’ previews broke the same day with the same error, `EBADDEVENGINES`. The site got its fix first, a `vercel.json` that installs the npm the repo pins:',
    ),
    code(
      'vercel.json',
      '{\n  "installCommand": "npm install -g \\"npm@$(node -p \\"require(\'./package.json\').devEngines.packageManager.version\\")\\" && npm ci"\n}',
    ),
    paragraph(
      'One problem, fixed twice, in two places. That’s the cost of a copy. I’m now exploring a harness with one source, kept in its own repo, that each project pulls from, with its own facts kept apart from the steps every project shares.',
    ),
    quote('A harness copied by hand drifts. One with a source can be kept.'),
    heading('Drawings that move at 60 fps'),
    paragraph(
      'Every case on this site has a drawing, and two of them move. For a while they ran at 30 frames a second to keep the page light, and I could feel it: they looked a little stuck. So the bar became 60, without making the page heavier.',
    ),
    paragraph(
      'The fix was to give the moving parts to the browser’s compositor, the part of the browser that can move things without the page’s main thread. The still parts stay in SVG. Each moving part became a small element laid over them, animated with the Web Animations API, and only ever moved by `transform` and `opacity`, the two properties the compositor can run on its own. The pencil fireworks behind the page moved off the main thread too, into a Web Worker that draws on an `OffscreenCanvas`.',
    ),
    paragraph(
      'Measured in a headless browser with the CPU slowed four times, the main thread’s work for the Spec-Bound Autonomy drawing went from 368 milliseconds of every second to 2.',
    ),
    heading('A demo video of real use'),
    {
      kind: ArticleBlockKind.Picture,
      src: PRODUCT_DEMO.videos[DemoVersion.Desktop].poster,
      width: 1920,
      height: 1200,
      alt: 'Mars Workbench on a laptop and a phone, both showing the week’s board with the plan just landed on it',
      caption:
        'The demo video’s still frame: the moment the week’s plan lands on the board',
    },
    paragraph(
      'Mars Workbench is shown by a video of how I really use it: an empty board, a week planned with Claude over MCP, and the plan landing on the board. It’s made with Remotion in a private repo of its own, because the raw recordings hold my real data, and only the two finished files come here: one for a laptop and a phone side by side, and one for a phone alone, picked at the site’s one breakpoint.',
    ),
    list(
      'It plays from the start when half of it is in view, and pauses when it scrolls away.',
      'It plays once, then offers **Replay**.',
      'With reduced motion on, it doesn’t play by itself: it shows its still frame and a **Play** button.',
    ),
    paragraph(
      'The drawings and the video follow one testing rule: an object that’s only there to be looked at is tested for how it behaves and how fast it runs, not for what it shows. What it shows, I check by eye on the preview.',
    ),
  ],
};

const DIARY_TO_PAINT: CaseArticle = {
  heroCaption:
    'A diary page, scribbled over but for three phrases, and the painting made from it',
  body: [
    paragraph(
      'I write a diary, and I break a line wherever the feeling turns. Diary to Paint reads one entry and paints it: not as an illustration of what happened, but as a picture of how it felt, from the outside of the day to its core and back out.',
    ),
    paragraph(
      'It works end to end. I send the text, and it answers with a painting. It can also stream each step as it finishes, so I can watch the entry being read before the picture arrives.',
    ),
    heading('Two readings at once'),
    paragraph(
      'The text is cleaned and cut into chunks at my line breaks, since that’s where I already mark a turn. Then two tracks read the chunks at the same time, and neither waits for the other:',
    ),
    list(
      '**Emotion**: a fixed, open emotion model reads each chunk, in the language I wrote it in, and scores 28 labels: 27 emotions and neutral. From those scores, the code works out how pleasant and how intense the chunk is.',
      '**Imagery**: one call to Claude reads the whole entry and returns three to six beats, in order. Each beat has its place on the scroll, from the outside to the struggle, the core and the landing, a motif, the objects it names, and up to two lines quoted word for word.',
    ),
    paragraph(
      'The emotion track uses no language model, on purpose. The same text always gives the same numbers, so the measurement can be trusted and compared. The imagery is a reading, not a measurement, so it is checked and stored as it came: every chunk in exactly one beat, in order, and every quote found word for word in the entry.',
    ),
    heading('Bone, flesh and skin'),
    paragraph(
      'The two tracks meet by chunk number, and each beat becomes a region of the painting. Then the code, not a model, writes the prompt, in three layers:',
    ),
    list(
      '**Bone, the emotion.** It sets each region’s temperature and weather: an atmosphere from how pleasant and how intense it is, and accents from its strongest emotions, such as warm lamps and open flowers for love, or dawn light at the edge for relief.',
      '**Flesh, the imagery.** It sets what is painted where: each beat’s motif in its place on the scroll, with the turning point as the largest figure.',
      '**Skin, the style.** One fixed block sets who paints it.',
    ),
    paragraph(
      'Two rules keep the bone honest. Numbers never go into the prompt as numbers, only as phrases. And the phrases stay in a warm range: a low moment becomes paler, emptier and further away, never darker. A hard day is painted as distance, not as gloom.',
    ),
    quote(
      'The style decides who paints, the imagery what is painted, and the emotion its weather.',
    ),
    heading('A style found at MoMA'),
    paragraph(
      'The skin started in a museum. At MoMA I photographed the works whose style I liked, and had Claude analyse what they share. That analysis became the style block that opens every prompt, so every entry is painted by the same hand, and the hand is one I chose.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/diary-to-paint-painting.jpg',
      width: 720,
      height: 1456,
      alt: 'A tall scroll painting in soft greens and pinks. At the top, “when I reach outward”, a figure on a winding river path reaching towards a far city. In the middle, small framed scenes of letters, books and a laptop around a mother hugging a child in a golden alcove. At the bottom, flowers, stepping stones, a lit house and “one thing at a time”',
      caption:
        'A painting from one entry: the outside at the top, the hug at the core, a lit house at the landing',
    },
    paragraph(
      'Read top to bottom, it follows the entry: reaching outward at the top, a hug at the core, and one thing at a time to land on. The two lines on the scroll are quoted from the entry itself.',
    ),
  ],
};

const IDEA_LIBRARY: CaseArticle = {
  heroCaption:
    'An idea folds into a paper plane, flies into the inbox, gets numbered and shelved, and comes back when I search',
  body: [
    paragraph(
      'Ideas show up at the worst times: on a walk, in the middle of something else, right before sleep. Most of them are gone by the time I could write them down properly. Ideas Library is a concept for keeping all of them, and making the pile worth something later. Apart from a first version of the capture app, it’s still a design, so most of this is the plan, not a result.',
    ),
    heading('Step 1: catch it with no friction'),
    paragraph(
      'Catching an idea has to cost almost nothing, or I won’t do it. So the first piece is a native iOS app, Dump, that opens to one text field with the keyboard already up. I type, tap **Dump**, and the field is empty again at once. There is no title, no tag and no folder to choose. The idea goes to the database as I wrote it, stamped with the moment I wrote it down.',
    ),
    paragraph(
      'Sending never waits on the network. Each idea is saved on the phone first and sent in the background whenever there is a connection, and the app only shows how many are still waiting when there are some. Nothing is shown back on the phone: reading is for later. Voice comes after that, for the moments when typing is too much.',
    ),
    quote('If catching an idea takes a decision, the idea is already gone.'),
    heading('Step 2: let the library sort itself'),
    paragraph(
      'Once enough ideas have piled up, the library starts to organize them: machine learning groups the ideas that are close, and tags them. At first I correct it by hand, moving an idea to another shelf or fixing a tag, and over time the library learns how I sort. The shelves should end up looking like me.',
    ),
    heading('Step 3: find what came before'),
    paragraph(
      'The third piece is search, and not only for words. When I have a new idea, the library should show me the earlier ones that are close to it, so an idea I had three times stops being three fragments and becomes one thing worth digging into.',
    ),
    heading('Where it could go'),
    list(
      '**Into Mars Workbench.** An idea that’s ready becomes a one-off task or a project on my week, so the path from thinking to doing is one step.',
      '**Into a coach.** With retrieval over the library, a future AI coach could answer from what I’ve actually been thinking about, not from a blank page.',
    ),
  ],
};

const LETS_COOK: CaseArticle = {
  heroCaption:
    'A mini program where two people keep a private list of dishes, films and things to do',
  body: [
    paragraph(
      'My wife and I often end up not knowing what to do. Not because there’s nothing to do: day to day, we think of a show to watch or a dish to cook, and by the evening it’s gone. The ideas were there, and nobody kept them.',
    ),
    heading('A private notebook for two'),
    paragraph(
      'Lets Cook is the place to keep them: a WeChat mini program that works as a private notebook only the two of us share. When one of us thinks of a dish, a show or a plan, it goes in. When we don’t know what to do, we open it, and the answer is already written down.',
    ),
    quote('We don’t lack ideas. We lack a place to keep them.'),
    heading('A test of the harness'),
    paragraph(
      'Lets Cook is also a practice run for the way I build. Mars Workbench and this site are built with a harness: rules, skills, specs and checks that let an AI agent do most of the coding while a person decides what to build. The question Lets Cook asks is whether that harness works for someone with little coding background.',
    ),
    paragraph(
      'So the person building it is my wife, writing her first code. If she can build a decent app with the harness, the harness is doing its job. If she can’t, it shows me where it still assumes too much.',
    ),
  ],
};

/**
 * Each project's article, by its id (design/specs/case-page.md). The drawing
 * is the project's own, in `projectsSection.ts`.
 */
export const PROJECT_ARTICLES: Record<ProjectId, CaseArticle> = {
  [ProjectId.Portfolio]: PORTFOLIO,
  [ProjectId.DiaryToPaint]: DIARY_TO_PAINT,
  [ProjectId.IdeaLibrary]: IDEA_LIBRARY,
  [ProjectId.LetsCook]: LETS_COOK,
};
