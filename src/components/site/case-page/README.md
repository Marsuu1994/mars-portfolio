# Case page

A map of this folder, for a person or an agent finding their way: which component draws which part of a case's page, and where its content and its tests live. Every case in the product section, Projects and Work has one. What the page shows and does is in [`design/specs/case-page.md`](../../../../design/specs/case-page.md); this file only says where things are.

## Where the page comes from

Each section has a route that builds one page for each of its cases ahead of time, and any other address under it is not found: `src/app/workbench/[slug]/page.tsx`, `src/app/projects/[slug]/page.tsx` and `src/app/work/[slug]/page.tsx`. All three are a few lines over `CaseRoute.tsx`, which reads a case's page from its section's collection with `casePageOf` (`src/content/casePages.ts`).

A collection holds, for each case, its card or box name, its title, its lede and its drawing, from the section's content (`productSection.ts`, `projectsSection.ts`, `workSection.ts`), and its article, from the section's articles (`productArticles.ts`, `projectArticles.ts`, `workArticles.ts`). An article gives its own title and lede only where its box's are placeholders, as Work's are. An article's body is a list of blocks (`src/content/article.ts`): paragraphs, headings, figures, pictures, quotes, lists and code.

## Components

Each line is a component, then the part of the page it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
CaseRoute                          a route's page: the case's page by its address, or not found
└── CasePage                       the page: the fireworks, the header, and the sheet with the article and more cases
    ├── Fireworks                  ../../ui/fireworks, client: the fireworks at the sides
    ├── CaseHeader                 the brand, the way back to the case's section and the seal
    │   └── HeaderBar, Brand       ../../ui/page-frame: the bar and the brand every page's header shares
    ├── Sheet                      ../../ui/page-frame: the paper the page sits on
    ├── ArticleHead                the card's or box's name, the title, the lede and the byline
    ├── ArticleFigure              the hero: the case's drawing, framed, with its caption
    ├── ArticleBody                the body's blocks, top to bottom
    │   ├── ArticleText            a paragraph's or a list item's words, with its code and bold
    │   ├── ArticleFigure          a figure (DrawingFigure, ../drawings) or a picture (ArticlePicture)
    │   └── ArticlePicture         a screenshot, photo or painting from public/, through the image optimizer
    └── MoreCases                  the section's other cases, each leading to its page
```

Everything is rendered on the server but the fireworks, the seal, and a moving drawing's player when its case shows it. The page has no state of its own.

## The other files

- `constants.ts`: the page's words a test reads too, how fast a reader reads, and the widest a picture shows.
- `readingMinutes.ts`: how many minutes an article's body takes to read, for the byline.
- `inlineRuns.ts`: splits a line of an article's text into its plain, code and bold runs.
- `../drawings/SpecToPreviewDrawing.tsx` and `../drawings/ThreeKindsOfWorkDrawing.tsx`: the two drawings only the articles show.

## Tests

- `CasePage.component.test.tsx`: the spec's items, on a desktop and a phone screen, through `test/component/casePage.tsx`, which renders a case's page as the route does.
- `readingMinutes.unit.test.ts` and `inlineRuns.unit.test.ts`: the byline's reading time and the text's runs; `src/content/casePages.unit.test.ts`: that every case has its page, where its title and lede come from, and the order of the other cases.
- `e2e/case-page.spec.ts`: the journeys, from the home page to the cases and back.
