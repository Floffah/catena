import { notFound } from "next/navigation";

import { RepositoryBrowseLocation } from "@/components/views/RepositoryBrowseLayout";
import RepositoryFileViewer from "@/components/views/RepositoryFileViewer";
import RepositorySubTree from "@/components/views/RepositorySubTree";

export default function RepositoryBrowseView({
    ownerName,
    repoName,
    branch,
    commitOid,
    path,
    pathType,
}: {
    ownerName: string;
    repoName: string;
    branch: string;
    commitOid: string;
    path: string;
    pathType: "blob" | "commit" | "tree";
}) {
    if (pathType === "commit") {
        return notFound();
    }

    return (
        <div className="min-w-0" data-repository-browse-content>
            <RepositoryBrowseLocation
                branch={branch}
                commitOid={commitOid}
                path={path}
                pathType={pathType}
            />
            {pathType === "tree" && (
                <RepositorySubTree
                    ownerName={ownerName}
                    repoName={repoName}
                    branch={branch}
                    path={path}
                />
            )}

            {pathType === "blob" && (
                <RepositoryFileViewer
                    ownerName={ownerName}
                    repoName={repoName}
                    branch={branch}
                    path={path}
                />
            )}
        </div>
    );
}
