import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    // The covers of an article's YouTube videos (`src/components/site/details-page/ArticleVideo.tsx`)
    remotePatterns: [new URL('https://i.ytimg.com/vi/**')],
  },
  // `next dev` would otherwise append a managed block to AGENTS.md whenever an
  // agent starts it; its one rule (read the installed version's docs) lives in
  // `AGENTS.md › Session start` instead
  agentRules: false,
};

export default nextConfig;
