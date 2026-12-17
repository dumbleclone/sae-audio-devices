/**
 * The server never sees a URL's `#section`, so its link to the other language
 * has none until React wakes the page, seconds on a slow one. This runs as the
 * HTML is read, and a press takes the section along either way: `pointerdown`
 * for any button or a held finger, `click` for the keyboard.
 */
const CODE = `for(const type of ["pointerdown","click"])addEventListener(type,(event)=>{const link=event.target.closest("a[hreflang]");if(link)link.hash=location.hash},true)`;

export const KeepSection = () => <script>{CODE}</script>;
