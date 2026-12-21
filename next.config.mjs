/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    // These known auth/member surfaces can be crawled far enough to see
    // noindex, but are never sitemap entries. This is not authorization.
    const routes = [
      "admin", "arena", "challenges", "dashboard", "fortschritt", "health",
      "leaderboard", "mitteilungen", "profil", "quests", "login",
      "registrieren", "bestaetigt", "onboarding",
    ];
    return routes.map((route) => ({
      source: `/${route}/:path*`,
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
};
export default nextConfig;
