export type CachePolicy = "cache" | "no-store";

const DEFAULT_UNSAFE_NO_STORE_OPS = Object.freeze([
  // Kernel-loading / kernel pool mutation operations. These can contain large
  // binary payloads, and caching them can break correctness by skipping
  // side-effects.
  // Error policy, diagnostics, and traceback share mutable toolkit state.
  "raw.erract",
  "raw.errdev",
  "raw.errprt",
  "raw.trcoff",
  "raw.failed",
  "raw.reset",
  "raw.getmsg",
  "raw.setmsg",
  "raw.sigerr",
  "raw.chkin",
  "raw.chkout",
  "raw.errch",
  "raw.errdp",
  "raw.errint",
  "raw.qcktrc",
  "raw.return",
  "raw.trcdep",
  "raw.trcnam",
  "kit.loadKernel",
  "kit.unloadKernel",
  "kit.kclear",
  // EK query metadata depends on the current physical files and active SELECT.
  "raw.ekccnt",
  "raw.ekcii",
  "raw.eklef",
  "raw.eknelt",
  "raw.ekpsel",
  "raw.ekssum",
  "raw.ekuef",
  "raw.ekfind",
  "raw.ekntab",
  "raw.ektnam",
  "raw.eknseg",
  "raw.ekgc",
  "raw.ekgd",
  "raw.ekgi",
  "raw.rdtext",
  "raw.putcml",
  "raw.spklef",
  "raw.spkuef",
  "raw.spksfs",
  "raw.spkpvn",
  "raw.spksub",
  "raw.spkezr",
  "raw.spkpos",
  "raw.spkez",
  "raw.spkezp",
  "raw.spkgeo",
  "raw.spkgps",
  "raw.spkssb",
  // Legacy geometry depends on live frame associations, radii and ephemerides.
  "raw.illum",
  "raw.srfxpt",
  "raw.subpt",
  "raw.subsol",
  "raw.edterm",
  "raw.furnsh",
  "raw.unload",
  // GF interrupt state and progress reports are observable across calls.
  "raw.gfbail",
  "raw.gfclrh",
  "raw.gfinth",
  "raw.gfrepu",
  "raw.gfrepi",
  "raw.gfrepf",
  "raw.kclear",
  // Every streaming operation changes the state of the open DAF writer.
  "raw.spk14b",
  "raw.spk14a",
  "raw.spk14e",
  // Each correction reads the active SPK set, including its priority order.
  "raw.spkcpo",
  "raw.spkcpt",
  "raw.spkcvo",
  "raw.spkcvt",
  "raw.azlcpo",
  "raw.spkacs",
  "raw.spkapo",
  "raw.spkapp",
  "raw.spkaps",
  "raw.spkltc",
  "raw.ltime",
  // DSK intersections depend on the live DAS claim, loaded segments and DSK
  // tolerances. Repeating a setter must apply it again after intervening writes.
  "raw.illum_pl02",
  "raw.illum_plid_pl02",
  "raw.limb_pl02",
  "raw.llgrid_pl02",
  "raw.subpt_pl02",
  "raw.subsol_pl02",
  "raw.term_pl02",
  "raw.dskx02",
  "raw.dskxsi",
  "raw.dskxv",
  // Surface models and frames can change between identical geometry requests.
  "raw.latsrf",
  "raw.srfnrm",
  "raw.limbpt",
  "raw.termpt",
  "raw.dskgtl",
  "raw.dskstl",
  // Each visibility search overwrites a live result window.
  "raw.gfpa",
  "raw.gfposc",
  "raw.gfrr",
  "raw.gfsntc",
  "raw.gfsubc",
  "raw.gfilum",
  "raw.udf",
  "raw.uddf",
  "raw.uddc",
  "raw.gfudb",
  "raw.gfuds",
  "raw.gfevnt",
  "raw.gffove",
  "raw.gfocce",
  "raw.gfoclt",
  "raw.gfrfov",
  "raw.gftfov",
]) satisfies readonly string[];

const DEFAULT_UNSAFE_NO_STORE_OPS_LOOKUP: Readonly<Record<string, true>> =
  Object.freeze(
    DEFAULT_UNSAFE_NO_STORE_OPS.reduce<Record<string, true>>((acc, op) => {
      acc[op] = true;
      return acc;
    }, {}),
  );

const matchesAnyPrefix = (
  op: string,
  prefixes: readonly string[] | undefined,
): boolean => {
  if (!prefixes || prefixes.length === 0) return false;
  for (const prefix of prefixes) {
    if (prefix && op.startsWith(prefix)) return true;
  }
  return false;
};

export type CreateCachePolicyOptions = {
  /** e.g. `withCaching()` or `withCachingSync()` (used for warning messages). */
  wrapperName: string;
  onWarning: (message: string) => void;

  policyByOp?: Record<string, CachePolicy> | undefined;
  noStorePrefixes?: string[] | undefined;

  allowBroadNoStorePrefixes?: boolean;
  allowUnsafePolicyOverrides?: boolean;
};

/**
 * Creates a cache-policy resolver with the same precedence / guardrails used by
 * `withCaching()` and `withCachingSync()`.
 */
export function createCachePolicy(
  opts: CreateCachePolicyOptions,
): (op: string) => CachePolicy {
  // Warning de-dupe (per wrapper instance).
  const warnedBroadNoStorePrefixSets = new Set<string>();
  const shouldWarnBroadNoStorePrefixes = (warnKey: string): boolean => {
    if (warnedBroadNoStorePrefixSets.has(warnKey)) return false;
    warnedBroadNoStorePrefixSets.add(warnKey);
    return true;
  };

  // Normalize once up-front so callers can't accidentally pass whitespace or
  // an empty string that behaves like a wildcard (`op.startsWith("") === true`).
  const noStorePrefixes = opts.noStorePrefixes
    ?.map((p) => p.trim())
    .filter((p) => p.length > 0);

  const allowUnsafePolicyOverrides = opts.allowUnsafePolicyOverrides === true;
  const allowBroadNoStorePrefixes = opts.allowBroadNoStorePrefixes === true;

  if (
    !allowBroadNoStorePrefixes &&
    noStorePrefixes &&
    noStorePrefixes.length > 0
  ) {
    const broad = noStorePrefixes.filter(
      (p) => p.length < 3 || !p.includes("."),
    );
    if (broad.length > 0) {
      const normalized = Array.from(new Set(broad)).sort();
      const warnKey = normalized.join("\u0000");
      if (shouldWarnBroadNoStorePrefixes(warnKey)) {
        const listed = normalized.map((p) => JSON.stringify(p)).join(", ");
        opts.onWarning(
          `${opts.wrapperName}: broad noStorePrefixes ${listed}. ` +
            `Prefixes are matched via op.startsWith(prefix) and may disable caching broadly. ` +
            `Prefer e.g. "kit." / "raw."-style prefixes, or set allowBroadNoStorePrefixes: true to silence this warning.`,
        );
      }
    }
  }

  // Cache policy precedence (Option A):
  // - Built-in unsafe default ops are always "no-store" unless allowUnsafePolicyOverrides.
  // - Otherwise, an explicit policy[op] overrides noStorePrefixes.
  // - noStorePrefixes provide default "no-store" behavior for matched ops.

  return (op: string): CachePolicy => {
    const explicit = opts.policyByOp?.[op];
    const isUnsafeDefault = DEFAULT_UNSAFE_NO_STORE_OPS_LOOKUP[op] === true;

    if (explicit === "cache") {
      if (isUnsafeDefault && !allowUnsafePolicyOverrides) return "no-store";
      return "cache";
    }

    if (explicit === "no-store") return "no-store";

    if (isUnsafeDefault) return "no-store";
    if (matchesAnyPrefix(op, noStorePrefixes)) return "no-store";
    return "cache";
  };
}
