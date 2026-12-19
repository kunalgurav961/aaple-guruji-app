/** Icon sets the app ships with. Must match the folders in frontend/src/icons. */
export const ICON_SETS = ["blue-gold", "soft-3d", "saffron", "engraved", "big-3d", "gold-line"] as const;
export type IconSet = (typeof ICON_SETS)[number];

/** Choices the admin makes for every user. */
export interface AppSettings {
  iconSet: IconSet;
}
