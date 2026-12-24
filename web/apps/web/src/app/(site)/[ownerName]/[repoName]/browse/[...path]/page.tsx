import { notFound } from "next/navigation";

import RepositoryBrowseView from "@/components/views/RepositoryBrowseView";
import RepositoryHomepage from "@/components/views/RepositoryHomepage";
import { serverResolveRepositoryGitPath } from "@/lib/server/repository";

export default async function Page({
    params,
    searchParams,
}: {
    params: Promise<{
        ownerName: string;
        repoName: string;
        path: string[];
    }>;
    searchParams: Promise<{ ref?: string | string[] }>;
}) {
    const [{ ownerName, repoName, path }, { ref }] = await Promise.all([
        params,
        searchParams,
    ]);
    const resolvedPath = await serverResolveRepositoryGitPath(
        ownerName,
        repoName,
        path.join("/"),
        typeof ref === "string" ? ref : undefined,
    );

    if (!resolvedPath) {
        return notFound();
    }

    if (resolvedPath.pathType !== "root") {
        return (
            <RepositoryBrowseView
                ownerName={ownerName}
                repoName={repoName}
                branch={resolvedPath.ref}
                commitOid={resolvedPath.commitOid}
                path={resolvedPath.path}
                pathType={resolvedPath.pathType}
            />
        );
    }

    return (
        <RepositoryHomepage
            ownerName={ownerName}
            repoName={repoName}
            currentRef={resolvedPath.ref}
        />
    );
}
