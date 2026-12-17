import { iconImage } from "@/features/image/utils/site-images";
import { METADATA } from "@/features/metadata/constants/metadata";
import { HTTP } from "@/shared/constants/http";

const { edge } = METADATA.ICON.APPLE;
export const size = { height: edge, width: edge };
export const contentType = HTTP.CONTENT_TYPE.PNG;

// iOS prefers this over the manifest's icons, rounds the corners itself and
// fills transparency with black: an opaque ground, the logo inset.
const AppleIcon = () => iconImage(METADATA.ICON.APPLE);

export default AppleIcon;
