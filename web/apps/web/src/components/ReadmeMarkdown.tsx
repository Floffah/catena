import type { Root } from "mdast";
import { posix } from "node:path";
import Markdown, { defaultUrlTransform } from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { SKIP, visit } from "unist-util-visit";

import ExpandableContent from "@catena/ui/components/ExpandableContent";

const readmeHeadingPrefix = "readme-heading-";

function remarkHideComments() {
    return (tree: Root) => {
        visit(tree, "html", (node, index, parent) => {
            if (
                !node.value.startsWith("<!--") ||
                index === undefined ||
                !parent
            ) {
                return;
            }

            const end = node.value.indexOf("-->", 4);
            node.value = end === -1 ? "" : node.value.slice(end + 3);
            if (!node.value) {
                parent.children.splice(index, 1);
                return [SKIP, index];
            }
        });
    };
}

export default function ReadmeMarkdown({
    content,
    ownerName,
    repoName,
    gitRef,
    path,
}: {
    content: string;
    ownerName: string;
    repoName: string;
    gitRef: string;
    path: string;
}) {
    const repoUrl = `/${encodeURIComponent(ownerName)}/${encodeURIComponent(repoName)}`;
    const browseUrl = `${repoUrl}/browse/${gitRef.split("/").map(encodeURIComponent).join("/")}`;

    return (
        <ExpandableContent
            collapseLabel="Collapse README"
            expandLabel="Show full README"
            headingPrefix={readmeHeadingPrefix}
        >
            <div className="prose prose-sm max-w-none dark:prose-invert">
                <Markdown
                    remarkPlugins={[remarkGfm, remarkHideComments]}
                    rehypePlugins={[
                        [rehypeSlug, { prefix: readmeHeadingPrefix }],
                    ]}
                    urlTransform={(url, key, node) => {
                        const safeUrl = defaultUrlTransform(url).trim();
                        if (
                            !safeUrl ||
                            /^(?:[a-z][a-z\d+.-]*:|\/\/|[?#])/i.test(safeUrl)
                        ) {
                            if (
                                safeUrl.startsWith("#") &&
                                safeUrl.length > 1 &&
                                !("dataFootnoteRef" in node.properties) &&
                                !("dataFootnoteBackref" in node.properties)
                            ) {
                                return `#${readmeHeadingPrefix}${safeUrl.slice(1)}`;
                            }
                            return safeUrl || undefined;
                        }

                        const suffixIndex = safeUrl.search(/[?#]/);
                        const urlPath =
                            suffixIndex === -1
                                ? safeUrl
                                : safeUrl.slice(0, suffixIndex);
                        const suffix =
                            suffixIndex === -1
                                ? ""
                                : safeUrl.slice(suffixIndex);

                        let segments: string[];
                        try {
                            segments = urlPath
                                .split("/")
                                .map(decodeURIComponent);
                        } catch {
                            return undefined;
                        }
                        if (
                            segments.some(
                                (segment) =>
                                    segment.includes("/") ||
                                    segment.includes("\\"),
                            )
                        ) {
                            return undefined;
                        }

                        const filePath = posix
                            .resolve(
                                "/",
                                posix.dirname(`/${path}`),
                                segments.join("/"),
                            )
                            .slice(1);
                        const hashIndex = suffix.indexOf("#");
                        const query =
                            hashIndex === -1
                                ? suffix
                                : suffix.slice(0, hashIndex);
                        const hash =
                            hashIndex === -1 ? "" : suffix.slice(hashIndex);
                        const params = new URLSearchParams(query);
                        params.set("ref", gitRef);
                        if (key === "src") {
                            params.set("path", filePath);
                            return `/raw${repoUrl}/file?${params}${hash}`;
                        }

                        const encodedPath = filePath
                            .split("/")
                            .map(encodeURIComponent)
                            .join("/");
                        return `${browseUrl}${encodedPath ? `/${encodedPath}` : ""}?${params}${hash}`;
                    }}
                >
                    {content}
                </Markdown>
            </div>
        </ExpandableContent>
    );
}
