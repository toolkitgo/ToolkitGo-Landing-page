import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  /**
   * Short links that the ToolkitGo WhatsApp bot and booking pages print for customers
   * ("Terms & Privacy: toolkitgo.in/terms", "Rate card: toolkitgo.in/rates"). The real pages live
   * under /legal, so these send people there instead of a 404. Do not remove while old messages exist.
   */
  async redirects() {
    return [
      { source: "/terms", destination: "/legal/terms-of-service", permanent: true },
      { source: "/privacy", destination: "/legal/privacy", permanent: true },
      // There is no public rate-card page yet; /services is the closest. Temporary, so it can change.
      { source: "/rates", destination: "/services", permanent: false },
    ];
  },
};

export default nextConfig;
