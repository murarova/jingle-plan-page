import { PLAY_STORE_URL } from "@/config/site";
import type { SiteData } from "@/types/site-data";

export const DEFAULT_SITE_DATA: SiteData = {
  links: {
    ios: { url: "" },
    android: { type: "play", url: PLAY_STORE_URL },
    privacy: { uk: "", en: "" },
    terms: { uk: "", en: "" },
    supportEmail: "",
    instagram: "",
  },
  apk: { available: false, version: "", sizeBytes: 0, sha256: "" },
};
