const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Share pictures are drawn on request, so their data and fonts must ship with them.
    outputFileTracingIncludes: { '/card/[...path]': ['./data/**/*.json', './card-fonts/*.ttf'] },
  },
};

export default nextConfig;
