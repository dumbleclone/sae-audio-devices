"use client";

import { useEffect } from "react";

/**
 * allonfire's AOFNoticeTitle: a special page's tab title (not found, an
 * error, offline: none takes metadata), set while the page shows. Never a
 * `<title>` element: a page left is hidden in React's `<Activity>`, not
 * unmounted, so a hoisted one would stay in the head. Hiding runs the
 * cleanup, which gives the tab back unless the next page has named it.
 */
export const NoticeTitle = ({ children }: { children: string }) => {
  useEffect(() => {
    const before = document.title;
    document.title = children;
    return () => {
      if (document.title === children) {
        document.title = before;
      }
    };
  }, [children]);
  return null;
};
