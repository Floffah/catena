import { render, screen } from "@testing-library/react";
import { expect, mock, test } from "bun:test";
import { HttpResponse, http } from "msw";

import RepositoryFileViewer from "@/components/views/RepositoryFileViewer";
import { server } from "@/test/server";

mock.module("@clerk/nextjs/server", () => ({
    auth: async () => ({ isAuthenticated: false }),
}));

test.each(["guide.md", "guide.MARKDOWN", "README"])(
    "renders %s as Markdown with repository-relative links",
    async (name) => {
        const path = `docs/setup/${name}`;
        const ref = "feature/docs";
        const commitOid = "a".repeat(40);
        const content = "# Setup guide\n\n[Next steps](../next.md)";
        const endpoint = "http://catena.test/v1/repositories/o/project/file";

        server.use(
            http.get(`${endpoint}/metadata`, () =>
                HttpResponse.json({
                    path,
                    name,
                    ref,
                    commitOid,
                    oid: "b".repeat(40),
                    size: content.length,
                }),
            ),
            http.get(endpoint, () => HttpResponse.text(content)),
        );

        render(
            await RepositoryFileViewer({
                ownerName: "o",
                repoName: "project",
                branch: ref,
                path,
            }),
        );

        const heading = screen.getByRole("heading", { name: "Setup guide" });
        expect(heading.closest("[style*='max-height']")).toBeNull();
        expect(
            screen
                .getByRole("link", { name: "Next steps" })
                .getAttribute("href"),
        ).toBe(
            "/o/project/browse/feature/docs/docs/next.md?ref=feature%2Fdocs",
        );
    },
);
