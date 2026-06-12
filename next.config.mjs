/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" }
    ]
  },
  async redirects() {
    return [
      { source: "/pos", destination: "/sales/pos", permanent: false },
      { source: "/orders", destination: "/sales/orders", permanent: false },
      { source: "/payments", destination: "/sales/payments", permanent: false },
      { source: "/products", destination: "/inventory/items", permanent: false },
      { source: "/inventory", destination: "/inventory/warehouse", permanent: false },
      { source: "/customers", destination: "/management/customer", permanent: false },
      { source: "/cashiers", destination: "/management/cashier", permanent: false },
      { source: "/outlets", destination: "/management/outlet", permanent: false },
      { source: "/reports", destination: "/analytics/reports", permanent: false },
      { source: "/analytics", destination: "/analytics/analytics", permanent: false }
    ];
  }
};

export default nextConfig;
