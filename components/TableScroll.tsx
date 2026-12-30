// The one way a table wider than its page is shown: it scrolls sideways in
// here, never the page. The region is labelled and focusable, so the keyboard
// can scroll it too (design-language.md §9), and on paper it does not exist —
// see `.table-scroll` in app/globals.css.
//
// Table classes that go with it: `table-pinned` keeps the first column in view
// while scrolling; `table-wide` lets a table of many columns fit a printed page.

import type { ReactNode } from "react";

type Name = { readonly label: string; readonly labelledBy?: never } | { readonly labelledBy: string; readonly label?: never };

export function TableScroll({ label, labelledBy, children }: Name & { readonly children: ReactNode }) {
  return (
    <div className="table-scroll" role="region" aria-label={label} aria-labelledby={labelledBy} tabIndex={0}>
      {children}
    </div>
  );
}
