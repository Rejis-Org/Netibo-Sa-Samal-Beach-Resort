import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Photos uploaded from the admin live in the public Supabase Storage bucket "unit-photos".
// next/image only loads remote images from hosts that are listed here.
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  // Old links to the former store page keep working.
  async redirects() {
    return [
      { source: "/store-and-bar", destination: "/store", permanent: true },
      { source: "/:locale(en|ceb|fil)/store-and-bar", destination: "/:locale/store", permanent: true },
    ];
  },
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/unit-photos/**" }]
      : [],
  },
  // Dev only: lets collaborators open the dev server through a tunnel (Cloudflare, ngrok, VS Code port forwarding).
  allowedDevOrigins: ["*.trycloudflare.com", "*.ngrok-free.app", "*.ngrok-free.dev", "*.ngrok.app", "**.devtunnels.ms"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
