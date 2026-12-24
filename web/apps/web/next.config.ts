import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import path from "node:path";

const nextConfig: NextConfig = {
    reactStrictMode: true,
    reactCompiler: true,
    cacheComponents: false,
    transpilePackages: ["@catena/ui"],
    output: "standalone",
    outputFileTracingRoot: path.join(__dirname, "../../.."),
};

export default function config(phase: string): NextConfig {
    if (phase !== PHASE_DEVELOPMENT_SERVER) {
        return nextConfig;
    }

    const apiUrl =
        process.env.CATENA_DIRECT_INSTANCE_URL ||
        process.env.NEXT_PUBLIC_CATENA_INSTANCE_URL ||
        "http://localhost:8080";
    return {
        ...nextConfig,
        async rewrites() {
            const route = "/raw/:owner/:repository/file";
            return [
                { source: route, destination: new URL(route, apiUrl).href },
            ];
        },
    };
}
