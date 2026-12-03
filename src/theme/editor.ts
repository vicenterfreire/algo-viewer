import { EditorView } from "@codemirror/view";

/**
 * Small overrides on top of the One Dark base theme so the editor blends into
 * the app's slate panel instead of sitting on its own background.
 * ADR-0006.
 */
export const algoEditorTheme = EditorView.theme(
  {
    "&": {
      height: "100%",
      backgroundColor: "transparent",
      color: "var(--text)",
      fontSize: "13px",
    },
    "&.cm-focused": {
      outline: "none",
    },
    ".cm-content": {
      caretColor: "var(--accent)",
      padding: "10px 0 24px",
      fontFamily: "var(--font-mono)",
    },
    ".cm-line": {
      padding: "0 18px",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      lineHeight: "1.7",
    },
    ".cm-gutters": {
      backgroundColor: "transparent",
      borderRight: "1px solid var(--border)",
      color: "#5d6779",
      paddingLeft: "4px",
    },
    ".cm-lineNumbers .cm-gutterElement": {
      padding: "0 10px 0 6px",
      minWidth: "32px",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(255, 255, 255, 0.025)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "transparent",
      color: "var(--muted)",
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "var(--accent)",
    },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection":
      {
        backgroundColor: "rgba(126, 167, 255, 0.22)",
      },
    ".cm-panels": {
      backgroundColor: "var(--panel-2)",
      color: "var(--text)",
    },
    ".cm-tooltip": {
      backgroundColor: "var(--panel-2)",
      border: "1px solid var(--border)",
    },
  },
  { dark: true },
);
