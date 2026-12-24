import type { ReactNode } from "react";

import RepositoryBrowseLayout from "@/components/views/RepositoryBrowseLayout";

export default async function Layout({
    children,
    params,
}: {
    children: ReactNode;
    params: Promise<{ ownerName: string; repoName: string }>;
}) {
    const { ownerName, repoName } = await params;

    return (
        <RepositoryBrowseLayout ownerName={ownerName} repoName={repoName}>
            {children}
        </RepositoryBrowseLayout>
    );
}
