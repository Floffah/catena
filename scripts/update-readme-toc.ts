import { remark } from "remark";
import remarkToc from "remark-toc";

const readme = Bun.file(new URL("../README.md", import.meta.url));
const source = await readme.text();
const contents =
    /^(<!-- BEGIN GENERATED CONTENTS .* -->)\n[\s\S]*?^(<!-- END GENERATED CONTENTS -->)$/m;
if (!contents.test(source)) {
    throw new Error("README.md is missing the generated contents markers");
}

const markdown = remark()
    .use(remarkToc, { heading: "Contents", minDepth: 2, tight: true })
    .data("settings", { bullet: "-", listItemIndent: "one" });
const tree = await markdown.run(markdown.parse(source));
const headingIndex = tree.children.findIndex(
    (node) =>
        node.type === "heading" &&
        node.depth === 2 &&
        node.children.length === 1 &&
        node.children[0].type === "text" &&
        node.children[0].value === "Contents",
);
const toc = tree.children[headingIndex + 1];
if (headingIndex < 0 || toc?.type !== "list") {
    throw new Error("Could not generate a table of contents for README.md");
}

const list = markdown.stringify({ type: "root", children: [toc] }).trimEnd();
const updated = source.replace(
    contents,
    (_, start, end) => `${start}\n${list}\n${end}`,
);
if (updated !== source) await Bun.write(readme, updated);
