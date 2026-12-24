"use client";

import {
    type ReactNode,
    Suspense,
    createContext,
    useContext,
    useLayoutEffect,
    useState,
} from "react";

import RepositoryFileTree from "@/components/views/RepositoryFileTree";

type BrowseLocation = {
    branch: string;
    commitOid: string;
    path: string;
    pathType: "blob" | "tree";
};

const BrowseLocationContext = createContext<(location: BrowseLocation) => void>(
    () => {},
);

export function RepositoryBrowseLocation({
    branch,
    commitOid,
    path,
    pathType,
}: BrowseLocation) {
    const setLocation = useContext(BrowseLocationContext);

    useLayoutEffect(() => {
        setLocation({ branch, commitOid, path, pathType });
    }, [setLocation, branch, commitOid, path, pathType]);

    return null;
}

export default function RepositoryBrowseLayout({
    children,
    ownerName,
    repoName,
}: {
    children: ReactNode;
    ownerName: string;
    repoName: string;
}) {
    const [location, setLocation] = useState<BrowseLocation>();

    return (
        <BrowseLocationContext.Provider value={setLocation}>
            <div className="grid min-w-0 flex-1 gap-4 lg:has-[[data-repository-browse-content]]:grid-cols-[16rem_minmax(0,1fr)] [&:not(:has([data-repository-browse-content]))>aside]:hidden">
                <aside
                    aria-label="Repository files"
                    className="h-72 min-w-0 self-start overflow-hidden rounded-lg bg-card p-2 ring-1 ring-foreground/10 lg:sticky lg:top-4 lg:h-[calc(100vh-8rem)]"
                >
                    {location && (
                        <RepositoryFileTree
                            key={JSON.stringify([
                                location.branch,
                                location.commitOid,
                            ])}
                            ownerName={ownerName}
                            repoName={repoName}
                            branch={location.branch}
                            commitOid={location.commitOid}
                            path={location.path}
                            isDirectory={location.pathType === "tree"}
                        />
                    )}
                </aside>
                <Suspense
                    fallback={
                        <p
                            role="status"
                            className="text-sm text-muted-foreground"
                        >
                            Loading repository contents…
                        </p>
                    }
                >
                    {children}
                </Suspense>
            </div>
        </BrowseLocationContext.Provider>
    );
}
