import {
  type Article,
  ArticleBlockKind,
  heading,
  list,
  paragraph,
} from '../article';
import {Drawing} from '../drawings';

/** A Museum of Mars, as the owner decided its text */
export const MARS_PORTFOLIO_ARTICLE: Article = {
  body: [
    paragraph(
      'I had never made a portfolio before. I only started this one because Critical Matter, a group at the MIT Media Lab, needed one from me. Now I’m so glad it did. It gave me the chance to build Mars Portfolio, a vivid museum of my work, and of me.',
    ),

    heading('The version I didn’t care about'),
    paragraph(
      'At first, I didn’t want to spend much effort, so I let Claude do most of the work. On November 20, 2026, the first version went online: ink mountains, a red sun, water running under the whole page, and a big headline in the sky.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/portfolio-landscape-home.webp',
      width: 1600,
      height: 1000,
      label:
        'The first home page: ink mountains under a red sun, water along the foot of the page, and a big headline in the sky',
      caption:
        'The first version, November 2026: a landscape that could belong to anyone',
    },
    paragraph(
      'It looked fine, as long as you didn’t look closely. Once you did, you could tell that nobody had put their heart into it. Of course I knew. But I stared at the portfolio Claude had made for me and had no idea where to begin: what to change, or how it could ever grow into something more. The deadline crept closer, and so did the anxiety.',
    ),

    heading('Epiphany on the dance floor'),
    paragraph(
      'That weekend, I was at Time Warp, a techno festival in New York. A German artist called Klangkuenstler was playing, and somewhere in that set, I sank into a deep flow.',
    ),
    paragraph(
      'What I love about his music is that it is minimal industrial techno (the name is my own invention). Minimal EDM is usually a soft thing, all whispers and fine grain. Until that night, I had never imagined that industrial techno, with drums and kicks this heavy, could be minimal too. One flow keeps going, fierce but steady, and inside it, small things change. The changes are tiny, but you hear every one of them, because everything around them holds still.',
    ),
    {
      kind: ArticleBlockKind.Video,
      youtubeId: 'z16Yq4X87Hs',
      label: 'Klangkuenstler @ Outworld Secret Rave, Berlin',
      caption:
        'Klangkuenstler, live set at Outworld Secret Rave, Berlin, June 30, 2024. Video, 1 hr 2 min.',
    },
    paragraph(
      'That night, I thought of *Resonance*, the work by Critical Matter that had drawn me in and never quite let me go. It takes the brainwaves of a meditating Buddhist monk and turns them into rippling water and moving light (Critical Matter, n.d.). And there I was, in the roar of a rave, just as focused, somewhere between the dancing and the thinking. What a strange and beautiful connection: absolute stillness and absolute motion, arriving at the same place.',
    ),
    paragraph(
      'I realized that this is the kind of art I like, and not only in music. Then a picture came to me: small fireworks, going off quietly behind a page that is modular, consistent and calm. The fireworks are the ideas that go off in my head, anywhere, at any time. The page is the order that holds them, the same order I still insist on in my code, in an age when AI can write so much of it for me.',
    ),
    paragraph(
      'So I threw out Claude’s design and started again from a blank page, to make a portfolio that was truly mine. This is where Mars Portfolio begins.',
    ),

    heading('Stillness'),
    paragraph(
      'The page is the steady flow. Its palette is industrial: black, white, and red only where it matters.',
    ),
    paragraph(
      'Everything I make sits in the same kind of box. There is a label on top, a drawing in the middle and a few words below, whether the box holds a platform I built at work or an idea I’m still designing. Every section keeps the same structure, and the whole page folds down to a phone without losing its shape. Nothing here asks to be noticed. That is its job. When the frame holds still, you can see what moves.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/portfolio-home-two-sizes.webp',
      width: 1600,
      height: 1000,
      label: 'This site’s home page on a desktop, and the same page on a phone',
      caption: 'The same order, at two sizes',
    },

    heading('Motion'),
    paragraph(
      'Then come the fireworks, the small changes inside the flow. They are drawn in thin pencil lines, each in its own color, and they live about 1.3 seconds before they are gone.',
    ),
    paragraph(
      'They were entirely new to me. I knew static pages and simple CSS transitions, but I had never built an animation like this. And I soon learned that beauty has a price. The first fireworks kept the browser busy for as long as the page was open, and on a large screen they fell to about 24 frames per second. Then my drawings began to move too. On a simulated slow phone, the two together dropped below 40.',
    ),
    paragraph(
      'The easy answer was to play the drawings at 30 frames per second. I tried it, and I could feel every missing frame. So I went the long way round:',
    ),
    list(
      '**Draw less.** Each firework went from about 33 brush strokes per frame to about 5, and looks the same.',
      '**Draw elsewhere.** The fireworks moved to a background thread, so they no longer compete with your scrolling and tapping. The drawings handed their motion to the part of the browser built for it.',
      '**Rest when nobody is watching.** Look away to another window, and the fireworks stop in midair. Come back, and they carry on.',
    ),
    paragraph(
      'The same slow phone now runs at 60, with no dropped frames. If you never noticed any of this, it worked.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.FireworkLife,
      label:
        'One firework in five moments: it climbs, climbs on, bursts, holds and fades',
    },
    paragraph(
      'The demo video on the home page moves in its own way. I wrote the storyboard, scene by scene: I open an empty board, plan my week with Claude, and come back to find it full. Claude and I turned it into animation with Remotion, a tool that makes videos out of React code, and then we watched it on the real page and cut it again. It grew into a repository of its own, `mars-video`, one more brick in the Mars universe.',
    ),

    heading('The halo from a half-dream'),
    paragraph(
      'One night, half asleep, I heard my cat knock over my computer. I went out to look. On the screen were the drawings I had made for Mars Workbench, and their lines were giving off a faint golden haze. For a moment I thought I had walked into a dream. Maybe I had. But when I woke up, the longer I looked at those lines, the more wrong they seemed. I decided to get that feeling back. Of course, a dream doesn’t come back easily. Six golds, four strengths of glow, two themes, all drawn side by side over four rounds of design, so that a line could look as if it had always been lit this way.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.HaloTrials,
      label:
        'Twelve lines tried for the drawings, side by side, two of them in dashed red frames',
      caption:
        'Every design we tried. The two in red frames are the ones we chose.',
    },
    paragraph(
      'The dream had a price as well. Safari refused to show the halo at all. When we made it show, it ate so much memory that the page could crash on an iPhone. So the light you see now is not light. It is eight lines, stacked under each stroke, each one wider and fainter than the last.',
    ),
    paragraph('As you can see, I got it back.'),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.LakeSunset,
      label:
        'A sun going down over a lake, with a small house on the shore; the sun, the water and the lit window glow in gold',
    },

    heading('Borrowed rules, returned better'),
    paragraph(
      'The idea came from a rave, but the way I built it came from work I had already done. In Mars Workbench, my weekly planner, Claude and I follow a set of rules we call the harness: design first, then a spec, then tests and code, then review. I copied those rules over and built this site in exactly the same way.',
    ),
    paragraph(
      'But a second project puts the rules to the test. Some of them turned out to be about the planner, not about how I work. Others were missing. So while I built the site, I kept improving the harness too. For example, I added a reviewer agent that only checks how the rules themselves are written.',
    ),
    paragraph(
      'By December, the copy had outgrown the original. So I sent it back: where the two projects disagreed, Mars Workbench now follows the portfolio. The rules they share moved into a repository of their own, `mars-harness`, and the next project can start from there.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.SharedHarness,
      label: 'mars-harness and the projects that share it',
    },

    heading('This is a Museum of Mars'),
    paragraph(
      'Mars is a {raver}. It was the rave, and the music, that brought this place into being.',
    ),
    paragraph(
      'Mars is a {critical thinker}. He doesn’t believe everything AI tells him. He keeps his own judgment, and that is why the mountains are gone.',
    ),
    paragraph(
      'Mars is a {software engineer}. It gives him the ground to build this museum on, and to keep it standing for years.',
    ),
    paragraph(
      'Mars is a {code artist}. However fast AI agents make the coding, he holds on to his taste in code and the quality of what he ships, no matter if it’s a display site or a heavy system of microservices.',
    ),
    paragraph(
      'Mars is a {pragmatic perfectionist}. In his mind there is a magnificent hall, full of small and clever things. He looks at the version in front of him and he’s often not satisfied, and sometimes he puts it off. But he knows that if he breaks the grand plan into small steps, and acts instead of letting the dream crush him, that hall won’t stay a distant dream.',
    ),
    paragraph(
      'This is a Museum of Mars, designed and built by Mars. Whether it becomes well known or sinks without a trace in the sea of the internet, he’s truly grateful to you for reading this far. It’s only a draft for now. Consider this your invitation: come back often.',
    ),
  ],
  references: [
    'Critical Matter. (n.d.). *Resonance*. MIT Media Lab. [https://www.media.mit.edu/projects/resonance_criticalmattergroup/overview/](https://www.media.mit.edu/projects/resonance_criticalmattergroup/overview/)',
    'KlangKuenstler. (2024, August 20). *Klangkuenstler @ Outworld Secret Rave, Berlin (live set)* [Video]. YouTube. [https://www.youtube.com/watch?v=z16Yq4X87Hs](https://www.youtube.com/watch?v=z16Yq4X87Hs)',
  ],
};
