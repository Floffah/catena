import { expect, test } from "bun:test";
import "next/dist/server/node-environment";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";

import { config } from "./proxy";

test.each([
    "/floffah/catena/browse/main/.dockerignore",
    "/floffah/catena/browse/main/.prettierrc.js",
    "/floffah/catena/browse/main/assets/logo.svg?ref=main",
    "/floffah/catena/browse/main/nested/favicon.ico",
    "/floffah/repo.js",
    "/settings/tokens/new",
    "/api/example",
])("runs Clerk's proxy for %s", (url) => {
    const matches = unstable_doesMiddlewareMatch({
        config,
        nextConfig: {},
        url,
    });

    expect(matches).toBe(true);
});

test.each([
    "/_next/static/chunks/app.js",
    "/_next/image?url=%2Flogo.png&w=64&q=75",
    "/favicon.ico",
])("skips Clerk's proxy for %s", (url) => {
    const matches = unstable_doesMiddlewareMatch({
        config,
        nextConfig: {},
        url,
    });

    expect(matches).toBe(false);
});
