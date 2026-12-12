/** @type {import('next').NextConfig} */
const nextConfig = {
  // Every page is prerendered, so ship plain static files. Vercel then serves them straight from the
  // CDN with no ISR reads or origin transfer, which keeps crawler traffic inside the Hobby plan.
  // Redirects live in vercel.json because static exports don't support next.config redirects.
  output: 'export',
  images: { unoptimized: true },
};

export default nextConfig;
