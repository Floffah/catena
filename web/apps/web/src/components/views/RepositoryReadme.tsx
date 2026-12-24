import ReadmeMarkdown from "@/components/ReadmeMarkdown";
import { serverGetRepositoryReadme } from "@/lib/server/repository";

export async function RepositoryReadme({
    ownerName,
    repoName,
    currentRef,
    path,
}: {
    ownerName: string;
    repoName: string;
    currentRef?: string;
    path?: string;
}) {
    const readme = await serverGetRepositoryReadme(
        ownerName,
        repoName,
        currentRef,
        path,
    );

    if (!readme) {
        return null;
    }

    return (
        <ReadmeMarkdown
            content={readme.content}
            ownerName={ownerName}
            repoName={repoName}
            gitRef={readme.ref}
            path={readme.path}
        />
    );
}
