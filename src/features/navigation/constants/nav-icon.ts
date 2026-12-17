import {
  IconAdjustmentsFilled,
  IconBoltFilled,
  IconDeviceSpeakerFilled,
  IconHomeFilled,
  IconMailFilled,
  IconToolFilled,
} from "@tabler/icons-react";

/** Each menu entry's icon, the header's and the drawer's alike. */
export const NAV_ICON = {
  accessory: IconAdjustmentsFilled,
  amplifiers: IconBoltFilled,
  cabinets: IconDeviceSpeakerFilled,
  contact: IconMailFilled,
  home: IconHomeFilled,
  lab: IconToolFilled,
} as const;
