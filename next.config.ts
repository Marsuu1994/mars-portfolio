import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  // `next dev` would otherwise append a managed block to AGENTS.md whenever an
  // agent starts it; its one rule (read the installed version's docs) lives in
  // `AGENTS.md › Session start` instead
  agentRules: false,
};

export default nextConfig;
