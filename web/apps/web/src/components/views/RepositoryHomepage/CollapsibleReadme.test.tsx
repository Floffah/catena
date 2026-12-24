import { act, render, screen } from "@testing-library/react";
import { expect, test } from "bun:test";

import ReadmeMarkdown from "@/components/ReadmeMarkdown";

import CollapsibleReadme from "./CollapsibleReadme";

test("expands the homepage README for matching heading links only", () => {
    window.history.replaceState(null, "", "/o/project#unrelated");

    try {
        render(
            <>
                <h2 id="unrelated">Outside the README</h2>
                <CollapsibleReadme>
                    <ReadmeMarkdown
                        ownerName="o"
                        repoName="project"
                        gitRef="main"
                        path="README.md"
                        content="## Get started"
                    />
                </CollapsibleReadme>
            </>,
        );

        const content = screen
            .getByRole("heading", { name: "Get started" })
            .closest<HTMLElement>("[style]");
        expect(content?.style.maxHeight).toBe("560px");

        act(() => {
            window.history.replaceState(null, "", "/o/project#get-started");
            window.dispatchEvent(new Event("hashchange"));
        });

        expect(content?.style.maxHeight).toBe("max-content");
    } finally {
        window.history.replaceState(null, "", "/");
    }
});
