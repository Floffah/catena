import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
    "/profile/me",
    "/home",
    "/new",
    "/new/(.*)",
    "/auth/(.*)",
    "/(.*)/new",
]);

const isAuthRoute = createRouteMatcher(["/", "/sign-in", "/sign-up"]);

export default clerkMiddleware(async (auth, req) => {
    if (isProtectedRoute(req)) await auth.protect();

    if (isAuthRoute(req)) {
        const { isAuthenticated } = await auth();

        if (isAuthenticated) {
            return NextResponse.redirect(new URL("/home", req.nextUrl));
        }
    }
});

export const config = {
    matcher: [
        // Repository paths can contain any file extension. Skip only reserved asset paths.
        "/((?!_next(?:/|$)|favicon\\.ico$).*)",
    ],
};
