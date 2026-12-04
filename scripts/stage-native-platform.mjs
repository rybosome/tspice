import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const repoRoot = path.resolve(__dirname, "..");

const SRC_ADDON_PATH = path.join(
  repoRoot,
  "packages",
  "backend-node",
  "native",
  "build",
  "Release",
  "tspice_backend_node.node",
);

const TARGETS = {
  darwin: {
    arm64: "tspice-native-darwin-arm64",
    x64: "tspice-native-darwin-x64",
  },
  linux: {
    arm64: "tspice-native-linux-arm64-gnu",
    x64: "tspice-native-linux-x64-gnu",
  },
};

const platform = process.platform;
const arch = process.arch;

const platformTargets = TARGETS[platform];
const targetPkg = platformTargets?.[arch];

if (process.argv.includes("--print-target")) {
  process.stdout.write(targetPkg ?? "");
  process.exit(0);
}

if (!targetPkg) {
  // No supported platform package for this runtime.
  const supportedPlatforms = Object.keys(TARGETS).join(", ");
  const supportedArchs = platformTargets
    ? Object.keys(platformTargets).join(", ")
    : null;

  const details = supportedArchs
    ? `Supported arch for ${platform}: ${supportedArchs}`
    : `Supported platforms: ${supportedPlatforms}`;

  console.warn(
    `[stage-native-platform] No native package for platform=${platform} arch=${arch}. ${details}. Skipping.`,
  );

  process.exit(0);
}

if (!fs.existsSync(SRC_ADDON_PATH)) {
  throw new Error(
    `Missing native addon at ${SRC_ADDON_PATH}. Run: pnpm -C packages/backend-node build:native`,
  );
}

if (platform === "linux" && arch === "arm64") {
  execFileSync(
    "bash",
    [path.join(__dirname, "ci", "check-linux-arm64-addon.sh"), SRC_ADDON_PATH],
    { stdio: "inherit" },
  );
}

const destPath = path.join(
  repoRoot,
  "packages",
  targetPkg,
  "tspice_backend_node.node",
);
fs.mkdirSync(path.dirname(destPath), { recursive: true });
fs.copyFileSync(SRC_ADDON_PATH, destPath);
