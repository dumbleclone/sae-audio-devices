/** The toast holding `text`, once Sonner draws it. */
export const toastWith = (text: string) =>
  [...document.querySelectorAll("[data-sonner-toast]")].find((each) =>
    each.textContent?.includes(text)
  );
