import type { NextConfig } from "next";
import { writeFileSync } from "node:fs";

// Opt-in client build diagnostics only; raw webpack data stays on the runner.
type EvidenceStats = { toJson(options: Record<string, boolean>): unknown };
type EvidenceCompiler = {
  hooks: { done: { tap(name: string, callback: (stats: EvidenceStats) => void): void } };
};

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  webpack(config, { dev, isServer }) {
    const destination = process.env.PORTFOLIO_BUNDLE_STATS;
    if (!dev && !isServer && destination) {
      config.plugins.push({
        apply(compiler: EvidenceCompiler) {
          compiler.hooks.done.tap("PortfolioBundleEvidence", (stats) => {
            writeFileSync(destination, JSON.stringify(stats.toJson({
              all: false, chunks: true, chunkModules: true,
              nestedModules: true, dependentModules: true, ids: true,
              groupModulesByAttributes: false, groupModulesByCacheStatus: false,
              groupModulesByExtension: false, groupModulesByLayer: false,
              groupModulesByPath: false, groupModulesByType: false,
            })));
          });
        },
      });
    }
    return config;
  },
};

export default nextConfig;
