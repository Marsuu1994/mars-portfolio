# The Workbench demo video

The demo video in the Mars Workbench section: the owner opens an empty board, plans the week with Claude through Mars Workbench's MCP tools, comes back to the plan on the board, and uses it. It is made with [Remotion](https://www.remotion.dev/), which draws each frame as a React component, and rendered to three MP4s that the site embeds. The plan, the storyboard and what is still open are in `design/spike/workbench-demo-video.md`.

This folder is its own npm project. The site's TypeScript, ESLint and knip skip it, and the site's CI doesn't install or build it; Prettier formats it with the site's config.

## Where things are

- `src/fonts.ts`: loads the site's fonts from files, for every render.
- `src/timeline.ts`: the one clock. The five beats and their lengths, what each device shows when, and every click, tap and swipe. Both devices read from it, so every beat starts and lands on the same frame on the laptop and the phone.
- `src/Root.tsx`: the three versions, as Remotion compositions: `Wide` (laptop and phone, 1920×1080), `DesktopOnly` (1920×1200) and `MobileOnly` (1080×1920), all 30 fps.
- `src/Demo.tsx`: one version: the blurred backdrop and the devices it shows.
- `src/devices/`: the laptop and phone frames; each scales a screen drawn at its real size into the frame.
- `src/screens/`: what each device's screen shows over time, and the cursor or fingertip.
- `src/board/`, `src/chat/`: stand-ins for Mars Workbench's board and the Claude app. The board becomes real screenshots and recordings; the chat is redrawn from the owner's recording, translated into English, with personal details and waiting time taken out. Until then every line in `src/chat/transcript.ts` is a bracketed stand-in.
- `public/recordings/`: the owner's recordings, once they exist.

## Commands

Run from this folder, after `npm install`:

- `npm run typecheck`: type-check the project.
- `npm run studio`: preview the compositions in Remotion Studio, in a browser.
- `npm run render:wide`, `render:desktop`, `render:mobile`: render one version to `out/`.

Remotion renders with a headless Chrome. On a machine without one, it downloads its own the first time the studio or a render runs. A cloud session already has one, so pass it to skip the download:

```bash
npm run render:wide -- --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
```

The fonts (Geist and Geist Mono, the site's) load from `node_modules` before the first frame, so every machine renders the same letters. Where the final renders run is still open (spike Q10).
