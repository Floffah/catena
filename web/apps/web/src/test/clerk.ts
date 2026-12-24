import { mock } from "bun:test";

let token = "initial-token";

export function setMockClerkToken(value: string) {
    token = value;
}

mock.module("@clerk/nextjs", () => ({
    useAuth() {
        return {
            getToken: async () => token,
            isLoaded: true,
            isSignedIn: true,
        };
    },
}));
