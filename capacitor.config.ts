import type { CapacitorConfig } from "@capacitor/cli";

// iOS app wrapper. Build the web part with `npm run build:app`, then `npx cap sync ios`.
const config: CapacitorConfig = {
  // Must match the Bundle ID registered in App Store Connect.
  appId: "se.frisell.flashkortspanska",
  appName: "Flashkort Spanska",
  webDir: "dist/client",
  ios: {
    contentInset: "never",
    backgroundColor: "#f7efe2",
  },
};

export default config;
