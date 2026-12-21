/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // jsdom (used by isomorphic-dompurify to clean product descriptions on the
    // server) reads its own files at runtime, so it must not be bundled
    serverExternalPackages: ["isomorphic-dompurify", "jsdom"],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'dvztt66ngx2v3.cloudfront.net',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'cdn.shopify.com',
                port: '',
                pathname: '/s/files/**',
            },
        ],
    },
    async redirects() {
        return [
            {
                source: '/policies/privacy-policy',
                destination: '/privacy',
                permanent: true,
            },
            {
                source: '/policies/terms-of-service',
                destination: '/terms',
                permanent: true,
            },
        ];
    },
};

module.exports = nextConfig;
