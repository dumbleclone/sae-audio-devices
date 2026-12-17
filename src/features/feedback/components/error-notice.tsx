import { IconRefresh } from "@tabler/icons-react";
import type { createTranslator, Messages } from "next-intl";
import { Button } from "@/shared/components/ui/button";
import { NoticeFrame } from "./notice-frame";

/** The boundary's `Common.Error` translator: `useTranslations` or `createTranslator`. */
type ErrorTranslator = ReturnType<
  typeof createTranslator<Messages, "Common.Error">
>;

/** What Next hands an error boundary (`error.tsx`, `global-error.tsx`). */
export type ErrorBoundaryProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

/**
 * allonfire's AOFErrorNotice: the notice with a retry button and, when the
 * error has a digest, a reference line so a report matches the server log.
 */
export const ErrorNotice = ({
  error,
  retry,
  t,
}: ErrorBoundaryProps & { t: ErrorTranslator }) => (
  <NoticeFrame
    action={
      <Button onClick={retry} size="lg" type="button">
        <IconRefresh aria-hidden />
        {t("retry")}
      </Button>
    }
    description={t("description")}
    heading={t("title")}
    reference={
      error.digest ? t("reference", { digest: error.digest }) : undefined
    }
  />
);
