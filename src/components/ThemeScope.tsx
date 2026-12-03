import type { CSSProperties, ReactNode } from "react";
import type { Theme } from "@/data/categories";
import { cn } from "@/lib/utils";

const FONT_VAR: Record<Theme["font"], string> = {
  display: "var(--font-bricolage)",
  serif: "var(--font-instrument)",
  heavy: "var(--font-anton)",
  round: "var(--font-unbounded)",
  mono: "var(--font-space-mono)",
};

/** CSS variables for a theme, for any element that should wear it. */
export function themeVars(theme: Theme): CSSProperties {
  return {
    "--t-base": theme.base,
    "--t-accent": theme.accent,
    "--t-accent2": theme.accent2,
    "--t-on-accent": theme.onAccent,
    "--t-font": FONT_VAR[theme.font],
  } as CSSProperties;
}

/** Sets a category's colours and display face as CSS variables for everything inside. */
export default function ThemeScope({
  theme,
  className,
  children,
}: {
  theme: Theme;
  className?: string;
  children: ReactNode;
}) {
  const style: CSSProperties = { ...themeVars(theme), backgroundColor: theme.base };

  return (
    <div data-font={theme.font} style={style} className={cn("relative isolate flex min-h-dvh flex-1 flex-col", className)}>
      {children}
    </div>
  );
}
