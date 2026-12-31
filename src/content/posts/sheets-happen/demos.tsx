import { createHooks, mergeStyles } from "@css-hooks/react";
import { useEffect, useState } from "react";
import { createStyleSheet } from "sheetcode";

import { ScreenReaderOnly } from "../../../components/screen-reader-only.tsx";
import { darkMode, hover, on as onTheme } from "../../../css.ts";
import { blue, gray, green, white } from "../../../design/colors.ts";

const demoPanel = mergeStyles(
  {
    background: gray(15),
    colorScheme: "light",
    margin: "24px 0",
    padding: 24,
  },
  onTheme(darkMode, { background: gray(85), colorScheme: "dark" }),
);

const markerColor = "--sheets-happen-marker-color";

declare module "react" {
  interface CSSProperties {
    [markerColor]?: string;
  }
}

const markerStyleSheet = createStyleSheet({
  "::marker": { color: `var(${markerColor})` },
});

export function MarkerDemo() {
  return (
    <figure style={{ ...demoPanel, display: "grid", gap: 4 }}>
      <style>{markerStyleSheet}</style>
      {[
        {
          title: "Pending tasks",
          color: "light-dark(#c46100, #ff9d42)",
          tasks: ["Proofread the article", "Schedule publication"],
        },
        {
          title: "Completed tasks",
          color: `light-dark(${green(50)}, ${green(35)})`,
          tasks: ["Draft the article", "Build the demos"],
        },
      ].map(({ title, color, tasks }) => (
        <details key={title} open>
          <summary
            style={mergeStyles(
              { [markerColor]: gray(50), cursor: "pointer" },
              onTheme(hover, {
                [markerColor]: `light-dark(${blue(60)}, ${blue(30)})`,
              }),
            )}>
            <span style={{ marginInlineStart: "0.3125em" }}>{title}</span>
          </summary>
          <ul
            style={{
              display: "grid",
              gap: 4,
              margin: "4px 0 0",
              paddingInlineStart: "2.5em",
            }}>
            {tasks.map(task => (
              <li key={task} style={{ [markerColor]: color }}>
                {task}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </figure>
  );
}

const progress = "--sheets-happen-progress";
const runProgress = "sheets-happen-run-progress";
const allowMotion = "@media (prefers-reduced-motion: no-preference)";
const { on, styleSheet: hooksStyleSheet } = createHooks(allowMotion);

const styleSheet =
  createStyleSheet({
    [`@property ${progress}`]: {
      syntax: '"<number>"',
      inherits: false,
      "initial-value": 1,
    },
    [`@keyframes ${runProgress}`]: {
      from: { [progress]: 0 },
      to: { [progress]: 1 },
    },
  }) + hooksStyleSheet();

export function SaveDemo() {
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const saving = status === "saving";

  useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => setStatus("saved"), 1200);
    return () => clearTimeout(timer);
  }, [saving]);

  return (
    <figure style={demoPanel}>
      <style>{styleSheet}</style>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}>
        <button
          type="button"
          aria-disabled={saving}
          onClick={() => {
            if (!saving) setStatus("saving");
          }}
          style={mergeStyles(
            {
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              font: "inherit",
              padding: "6px 10px",
              border: 0,
              borderRadius: 4,
              backgroundColor: saving ? gray(62) : blue(50),
              color: white,
              cursor: saving ? "default" : "pointer",
              outlineOffset: 2,
            },
            onTheme("&:focus-visible", { outline: `2px solid ${blue(50)}` }),
            !saving && onTheme(hover, { backgroundColor: blue(55) }),
            !saving && onTheme("&:active", { backgroundColor: blue(60) }),
          )}>
          {saving && (
            <span
              aria-hidden="true"
              style={mergeStyles(
                {
                  display: "inline-block",
                  width: "0.75em",
                  aspectRatio: 1,
                  borderTop: "2px solid currentColor",
                  borderRadius: "50%",
                  rotate: `calc(var(${progress}) * 1turn)`,
                },
                on(allowMotion, {
                  animation: `${runProgress} 1s linear infinite`,
                }),
              )}
            />
          )}
          {saving ? "Saving…" : "Save"}
        </button>
        <div role="status">
          {saving && <ScreenReaderOnly>Saving…</ScreenReaderOnly>}
          {status === "saved" && (
            <span
              style={mergeStyles(
                { opacity: `var(${progress})` },
                on(allowMotion, { animation: `${runProgress} 400ms ease-out` }),
              )}>
              Changes saved.
            </span>
          )}
        </div>
      </div>
    </figure>
  );
}
