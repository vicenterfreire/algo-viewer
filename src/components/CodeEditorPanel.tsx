import { useEffect, useRef, type ReactNode } from "react";
import { basicSetup } from "codemirror";
import { EditorState, Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { algoEditorTheme } from "../theme/editor";

interface CodeEditorPanelProps {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  children?: ReactNode;
}

/**
 * CodeMirror 6 wrapper. Owns the EditorView lifecycle; the app owns the code
 * string (ADR-0006).
 */
export function CodeEditorPanel({
  value,
  onChange,
  onRun,
  children,
}: CodeEditorPanelProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) {
      return;
    }

    const runKeymap = Prec.high(
      keymap.of([
        {
          key: "Mod-Enter",
          preventDefault: true,
          run: () => {
            onRunRef.current();
            return true;
          },
        },
      ]),
    );

    const view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: value,
        extensions: [
          runKeymap,
          basicSetup,
          javascript(),
          oneDark,
          algoEditorTheme,
          EditorView.lineWrapping,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      }),
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Created once per mount; external value changes are synced below.
  }, []);

  useEffect(() => {
    const view = viewRef.current;

    if (!view) {
      return;
    }

    const current = view.state.doc.toString();

    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div className="panel panel--editor" aria-label="Code editor">
      <div className="panel__header">
        <span className="panel__tab">algorithm.js</span>
        <span className="panel__hint">
          <kbd>Ctrl</kbd>
          <span aria-hidden="true">/</span>
          <kbd>⌘</kbd>
          <span>+</span>
          <kbd>Enter</kbd>
          <span>to run</span>
        </span>
      </div>
      <div className="code-editor" ref={hostRef} />
      {children}
    </div>
  );
}
