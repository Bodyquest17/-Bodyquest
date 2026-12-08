/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/bestaetigt", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] }];
  },
};
export default nextConfig;
