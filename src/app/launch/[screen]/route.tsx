import { launchScreen } from "@/features/image/utils/site-images";
import { launchScreenRoute } from "@/features/metadata/utils/launch-screen-route";

// The folder METADATA.PATH.LAUNCH_SCREEN names: one PNG per device,
// orientation and colour scheme, built at build time: the logo in the
// scheme's colours on the scheme's ground.
export const { GET, generateStaticParams } = launchScreenRoute(launchScreen);
