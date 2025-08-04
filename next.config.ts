const nextConfig = {
    eslint: {
        ignoreDuringBuilds: true,
    },
    typescript: {
        ignoreBuildErrors: true, // 이거 추가
    },
    // 🔥 실험적 기능 설정 (Server Actions 관련 타입 체크 완화)
    experimental: {
        // serverActions 관련 옵션들
        serverActions: {
            allowedOrigins: ['localhost:3000', '127.0.0.1:3000'],
        },
        // 타입 체크 모드를 legacy로 설정하여 엄격한 검사 완화
        typedRoutes: false,
    },

    // 환경별 API URL 설정
    async rewrites() {
        return [
            {
                source: "/api/:path*",
                destination: `${process.env.BACKEND_URL || "http://localhost:8080"}/api/:path*`
            }
        ]
    },

    // 환경 변수 설정
    env: {
        BACKEND_URL: process.env.BACKEND_URL || "http://localhost:8080",
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api"
    },

    // 이미지 최적화 설정 (업로드된 이미지용)
    images: {
        domains: ['localhost'],
        remotePatterns: [
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '8080',
                pathname: '/uploads/**',
            },
            {
                protocol: 'https',
                hostname: '**', // 프로덕션용 이미지 도메인
            }
        ],
    },

    // 보안 헤더 설정
    async headers() {
        return [
            {
                source: "/api/:path*",
                headers: [
                    {
                        key: "Access-Control-Allow-Origin",
                        value: "http://localhost:3000"
                    },
                    {
                        key: "Access-Control-Allow-Methods",
                        value: "GET, POST, PUT, DELETE, PATCH, OPTIONS"
                    },
                    {
                        key: "Access-Control-Allow-Headers",
                        value: "Content-Type, Authorization, X-User-Id"
                    },
                    {
                        key: "Access-Control-Allow-Credentials",
                        value: "true"
                    }
                ]
            }
        ]
    }
};


export default nextConfig
