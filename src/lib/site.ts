const host = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const SITE = {
  name: "Heftly",
  url: host.replace(/\/$/, ""),
  tagline: "Know what to study first",
  description:
    "Heftly tells college and university students what to work on right now, based on marks, deadlines and the time they have. Free, no account, works offline.",
  email: "sochixai@gmail.com",
  maker: "SochiX",
  makerUrl: "https://sochix.vercel.app",
};

/** Ads stay completely off until these are set in the hosting environment. */
export const ADS = {
  client: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "",
  slot: process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "",
};
