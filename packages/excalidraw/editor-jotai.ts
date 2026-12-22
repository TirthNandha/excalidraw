// eslint-disable-next-line no-restricted-imports
import {
  atom,
  createStore,
  type PrimitiveAtom,
  type WritableAtom,
} from "jotai";
import { createIsolation as createJotaiIsolation } from "jotai-scope";
import React from "react";

// jotai-scope@0.7.5 compiles JSX to `React.createElement(...)` without importing
// `React`, throwing `ReferenceError: React is not defined` when `React` is not a
// global. Provide `React` on `globalThis` only for the synchronous `Provider` call.
export const createIsolation = (): ReturnType<typeof createJotaiIsolation> => {
  const isolation = createJotaiIsolation();
  const OriginalProvider = isolation.Provider;

  const Provider: typeof OriginalProvider = (props) => {
    const globalWithReact = globalThis as { React?: typeof React };
    const hasGlobalReact = Object.prototype.hasOwnProperty.call(
      globalThis,
      "React",
    );
    const prevReact = globalWithReact.React;
    if (prevReact === undefined) {
      globalWithReact.React = React;
    }
    try {
      return OriginalProvider(props);
    } finally {
      if (prevReact === undefined) {
        if (hasGlobalReact) {
          globalWithReact.React = prevReact;
        } else {
          delete globalWithReact.React;
        }
      }
    }
  };

  return {
    ...isolation,
    Provider,
  };
};

const jotai = createIsolation();

export { atom, PrimitiveAtom, WritableAtom };
export const { useAtom, useSetAtom, useAtomValue, useStore } = jotai;
export const EditorJotaiProvider: ReturnType<
  typeof createIsolation
>["Provider"] = jotai.Provider;

export const editorJotaiStore: ReturnType<typeof createStore> = createStore();
