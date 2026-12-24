import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
    reactStrictMode: true,
    reactCompiler: true,
    cacheComponents: false,
    output: "standalone",
    outputFileTracingRoot: path.join(__dirname, "../../.."),
};

export default nextConfig;
