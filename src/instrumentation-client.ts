import { env } from "@/environment/environment";
import { guardPerformanceMeasure } from "@/features/instrumentation/utils/guard-performance-measure";
import { ENV } from "@/shared/constants/env";

// Runs before the site is interactive. In development only, keep React's
// component timing from throwing on every 404 (vercel/next.js#86060).
if (env.NODE_ENV === ENV.NODE.DEVELOPMENT) {
  guardPerformanceMeasure(performance);
}
