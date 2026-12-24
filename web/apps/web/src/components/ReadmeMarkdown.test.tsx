import { act, render, screen, waitFor } from "@testing-library/react";
import { expect, test } from "bun:test";

import ReadmeMarkdown from "@/components/ReadmeMarkdown";

const repository = {
    ownerName: "o",
    repoName: "project",
    gitRef: "feature/docs",
    path: "docs/setup/README.md",
};

test("hides parsed comments and preserves literal markup", () => {
    const { container } = render(
        <ReadmeMarkdown
            {...repository}
            content={[
                "<!-- generated contents",
                "hide this -->",
                "<!-- hide this too -->",
                "",
                "Keep <!-- hide inline --> this.",
                "",
                "`<!-- inline code -->`",
                "",
                "```html",
                "<!-- fenced code -->",
                "```",
                "",
                "<details>literal markup</details>",
            ].join("\n")}
        />,
    );

    expect(container.textContent).not.toContain("hide");
    expect(screen.getByText("Keep this.")).toBeTruthy();
    expect(screen.getByText("<!-- inline code -->")).toBeTruthy();
    expect(screen.getByText("<!-- fenced code -->")).toBeTruthy();
    expect(screen.getByText("<details>literal markup</details>")).toBeTruthy();
});

test("makes table of contents links target GitHub-style heading slugs", () => {
    render(
        <ReadmeMarkdown
            {...repository}
            content={
                "[Contents](#get-started-1)\n\n## Get *started*!\n\n## Get started\n\nA footnote.[^tip]\n\n[^tip]: Tip."
            }
        />,
    );

    const headings = screen.getAllByRole("heading", { name: /get started/i });
    const target = screen
        .getByRole("link", { name: "Contents" })
        .getAttribute("href");
    expect(headings.map(({ id }) => id)).toEqual([
        "readme-heading-get-started",
        "readme-heading-get-started-1",
    ]);
    expect(target).toBe("#" + headings[1].id);
    expect(screen.getByRole("link", { name: "1" }).getAttribute("href")).toBe(
        "#user-content-fn-tip",
    );
});

test("opens the README for incoming bare heading fragments", async () => {
    render(<ReadmeMarkdown {...repository} content="## Get started" />);
    const heading = screen.getByRole("heading", { name: "Get started" });
    try {
        act(() => {
            window.location.hash = "get-started";
            window.dispatchEvent(new Event("hashchange"));
        });
        await waitFor(() => {
            expect(heading.closest("[style]")?.getAttribute("style")).toContain(
                "max-content",
            );
        });
    } finally {
        window.history.replaceState(null, "", "/");
    }
});

test("resolves repository paths and keeps safe external URLs", () => {
    render(
        <ReadmeMarkdown
            {...repository}
            content={[
                "[Guide](../guide%20one.md?view=1#notes)",
                "[Root file](/CONTRIBUTING.md)",
                "[Root](../../)",
                "[External](https://example.com/a)",
                "[Protocol relative](//example.com/b)",
                "[Unsafe](javascript:alert%281%29)",
                "![Logo](./assets/logo.png?size=2&ref=wrong#symbol)",
                "![External logo](https://example.com/logo.png)",
            ].join("\n\n")}
        />,
    );

    expect(
        screen.getByRole("link", { name: "Guide" }).getAttribute("href"),
    ).toBe(
        "/o/project/browse/feature/docs/docs/guide%20one.md?view=1&ref=feature%2Fdocs#notes",
    );
    expect(
        screen.getByRole("link", { name: "Root file" }).getAttribute("href"),
    ).toBe("/o/project/browse/feature/docs/CONTRIBUTING.md?ref=feature%2Fdocs");
    expect(
        screen.getByRole("link", { name: "Root" }).getAttribute("href"),
    ).toBe("/o/project/browse/feature/docs?ref=feature%2Fdocs");
    expect(
        screen.getByRole("link", { name: "External" }).getAttribute("href"),
    ).toBe("https://example.com/a");
    expect(
        screen
            .getByRole("link", { name: "Protocol relative" })
            .getAttribute("href"),
    ).toBe("//example.com/b");
    expect(screen.getByText("Unsafe").hasAttribute("href")).toBe(false);

    const imageSrc = screen
        .getByRole("img", { name: "Logo" })
        .getAttribute("src");
    const imageUrl = new URL(imageSrc ?? "", "http://localhost");
    expect(imageUrl.pathname).toBe("/raw/o/project/file");
    expect(imageUrl.searchParams.get("ref")).toBe("feature/docs");
    expect(imageUrl.searchParams.get("path")).toBe(
        "docs/setup/assets/logo.png",
    );
    expect(imageUrl.searchParams.get("size")).toBe("2");
    expect(imageUrl.hash).toBe("#symbol");
    expect(
        screen.getByRole("img", { name: "External logo" }).getAttribute("src"),
    ).toBe("https://example.com/logo.png");
});
