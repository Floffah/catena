import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test } from "bun:test";
import { HttpResponse, http } from "msw";

import "@/test/clerk";
import { routerPushCalls } from "@/test/navigation";
import { server } from "@/test/server";

const branch = "release/next";
const commitOid = "abcdef1234567890";

function mockTreeRequests() {
    const requestedDirectories: string[] = [];
    const entries: Record<string, { path: string; type: string }[]> = {
        "": [
            { path: "src", type: "tree" },
            { path: "README.md", type: "blob" },
        ],
        src: [
            { path: "src/lib", type: "tree" },
            { path: "src/entry #1.ts", type: "blob" },
        ],
        "src/lib": [{ path: "src/lib/deep.ts", type: "blob" }],
    };
    server.use(
        http.get(
            "http://catena.test/v1/repositories/alice/project/tree",
            ({ request }) => {
                const query = new URL(request.url).searchParams;
                expect(query.get("ref")).toBe(commitOid);
                expect(query.get("recursive")).toBe("false");
                const path = query.get("path") ?? "";
                requestedDirectories.push(path);
                return HttpResponse.json({ entries: entries[path] });
            },
        ),
    );
    return requestedDirectories;
}

async function renderBrowser(startPath: string) {
    const { default: AuthProvider } = await import("@/providers/AuthProvider");
    const { default: RepositoryBrowseLayout, RepositoryBrowseLocation } =
        await import("./RepositoryBrowseLayout");

    function browser(path: string, pathType: "blob" | "tree" = "blob") {
        return (
            <AuthProvider>
                <RepositoryBrowseLayout ownerName="alice" repoName="project">
                    <div key={path} data-repository-browse-content>
                        <RepositoryBrowseLocation
                            branch={branch}
                            commitOid={commitOid}
                            path={path}
                            pathType={pathType}
                        />
                        {path}
                    </div>
                </RepositoryBrowseLayout>
            </AuthProvider>
        );
    }

    const view = render(browser(startPath), { reactStrictMode: true });
    const sidebar = screen.getByLabelText("Repository files");
    const getTree = () => sidebar.querySelector("file-tree-container");
    const getRow = (path: string) =>
        getTree()?.shadowRoot?.querySelector(
            `button[data-item-path="${path}"]`,
        );
    const findRow = (path: string) =>
        waitFor(() => {
            const row = getRow(path);
            if (!row) {
                throw new Error(`No tree row for ${path}`);
            }
            return row;
        });

    return {
        getTree,
        getRow,
        findRow,
        navigate(path: string, pathType: "blob" | "tree" = "blob") {
            view.rerender(browser(path, pathType));
        },
    };
}

test("loads only expanded folders and keeps the sidebar mounted across browse navigation", async () => {
    const requests = mockTreeRequests();
    const { getTree, getRow, findRow, navigate } =
        await renderBrowser("README.md");

    const folder = await findRow("src/");
    const originalTree = getTree();
    expect(folder.getAttribute("aria-expanded")).toBe("false");
    expect(requests).toEqual([""]);

    fireEvent.click(folder);
    await findRow("src/entry #1.ts");
    expect(requests).toEqual(["", "src"]);
    expect(getRow("src/lib/deep.ts")).toBeNull();
    expect(routerPushCalls).toEqual([
        "/alice/project/browse/release/next/src?ref=release%2Fnext",
    ]);

    navigate("src", "tree");
    fireEvent.click(await findRow("src/"));
    await waitFor(() => {
        expect(getRow("src/")?.getAttribute("aria-expanded")).toBe("false");
    });
    expect(routerPushCalls).toHaveLength(1);
    fireEvent.click(await findRow("src/"));
    const file = await findRow("src/entry #1.ts");
    fireEvent.click(file);
    expect(routerPushCalls.at(-1)).toBe(
        "/alice/project/browse/release/next/src/entry%20%231.ts?ref=release%2Fnext",
    );
    navigate("src/entry #1.ts");

    expect(getTree()).toBe(originalTree);
    expect(getRow("src/")?.getAttribute("aria-expanded")).toBe("true");
    expect(requests).toEqual(["", "src"]);
});

test("reveals and selects a deep link without triggering navigation", async () => {
    const requests = mockTreeRequests();
    const { findRow } = await renderBrowser("src/lib/deep.ts");

    const file = await findRow("src/lib/deep.ts");
    expect(file.getAttribute("aria-selected")).toBe("true");
    expect(requests).toEqual(["", "src", "src/lib"]);
    expect(routerPushCalls).toEqual([]);
});
