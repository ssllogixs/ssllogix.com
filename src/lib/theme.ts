export interface ThemeTokens {
  navy: string;
  midnight: string;
  royal: string;
  electric: string;
  cyan: string;
  orange: string;
  amber: string;
  ice: string;
}

export const DEFAULT_THEME: ThemeTokens = {
  navy: "#050D26",
  midnight: "#0B1A42",
  royal: "#0033A8",
  electric: "#006BFF",
  cyan: "#00D4FF",
  orange: "#FF5A00",
  amber: "#FFA800",
  ice: "#F4F7FC",
};

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function normalizeTheme(input: unknown): ThemeTokens {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return {
    navy: typeof src.navy === "string" && HEX_RE.test(src.navy) ? src.navy : DEFAULT_THEME.navy,
    midnight: typeof src.midnight === "string" && HEX_RE.test(src.midnight) ? src.midnight : DEFAULT_THEME.midnight,
    royal: typeof src.royal === "string" && HEX_RE.test(src.royal) ? src.royal : DEFAULT_THEME.royal,
    electric: typeof src.electric === "string" && HEX_RE.test(src.electric) ? src.electric : DEFAULT_THEME.electric,
    cyan: typeof src.cyan === "string" && HEX_RE.test(src.cyan) ? src.cyan : DEFAULT_THEME.cyan,
    orange: typeof src.orange === "string" && HEX_RE.test(src.orange) ? src.orange : DEFAULT_THEME.orange,
    amber: typeof src.amber === "string" && HEX_RE.test(src.amber) ? src.amber : DEFAULT_THEME.amber,
    ice: typeof src.ice === "string" && HEX_RE.test(src.ice) ? src.ice : DEFAULT_THEME.ice,
  };
}

export function themeToCssVariables(theme: ThemeTokens): Record<string, string> {
  return {
    "--color-navy": theme.navy,
    "--color-midnight": theme.midnight,
    "--color-royal": theme.royal,
    "--color-electric": theme.electric,
    "--color-cyan": theme.cyan,
    "--color-orange": theme.orange,
    "--color-amber": theme.amber,
    "--color-ice": theme.ice,
  };
}
