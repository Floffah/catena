"use client";

import type { FileTreeChildPage } from "@pierre/trees";
import { FileTree, useFileTree } from "@pierre/trees/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { apiFetch } from "@/lib/api";
import { useCatenaAuth } from "@/providers/AuthProvider";

export default function RepositoryFileTree({
    ownerName,
    repoName,
    branch,
    commitOid,
    path,
    isDirectory,
}: {
    ownerName: string;
    repoName: string;
    branch: string;
    commitOid: string;
    path: string;
    isDirectory: boolean;
}) {
    const router = useRouter();
    const { isLoading: isAuthLoading } = useCatenaAuth();
    const [loadState, setLoadState] = useState<"loading" | "loaded" | "error">(
        "loading",
    );
    const activePath = useRef(path);
    const { model } = useFileTree({
        paths: [],
        initialExpansion: "closed",
        flattenEmptyDirectories: false,
        search: true,
        onSelectionChange: (paths) => {
            if (paths.length !== 1) {
                return;
            }

            const selectedPath = paths[0].replace(/\/$/, "");
            if (selectedPath === activePath.current) {
                return;
            }

            activePath.current = selectedPath;
            const browsePath = [branch, selectedPath]
                .join("/")
                .split("/")
                .map(encodeURIComponent)
                .join("/");
            const query = new URLSearchParams({ ref: branch });
            router.push(
                `/${encodeURIComponent(ownerName)}/${encodeURIComponent(repoName)}/browse/${browsePath}?${query}`,
                { scroll: false },
            );
        },
    });

    useEffect(() => {
        if (isAuthLoading) {
            return;
        }

        async function listDirectory(
            directory: string,
            signal: AbortSignal,
        ): Promise<FileTreeChildPage> {
            const { data } = await apiFetch.GET(
                "/v1/repositories/{owner}/{repository}/tree",
                {
                    params: {
                        path: { owner: ownerName, repository: repoName },
                        query: {
                            ref: commitOid,
                            path: directory.replace(/\/$/, ""),
                            recursive: false,
                        },
                    },
                    signal,
                    cache: "no-store",
                },
            );
            if (!data) {
                throw new Error("Could not load repository files.");
            }

            const paths: string[] = [];
            const unloadedDirectories: string[] = [];
            for (const entry of data.entries) {
                if (entry.type === "tree") {
                    const directoryPath = entry.path + "/";
                    paths.push(directoryPath);
                    unloadedDirectories.push(directoryPath);
                } else if (entry.type === "blob") {
                    paths.push(entry.path);
                }
            }
            return { paths, unloadedDirectories };
        }

        const connection = model.loadOnExpand((directory, { signal }) =>
            listDirectory(directory, signal),
        );
        const controller = new AbortController();
        void listDirectory("/", controller.signal)
            .then((listing) => {
                if (!controller.signal.aborted) {
                    model.replaceChildren(null, listing);
                    setLoadState("loaded");
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setLoadState("error");
                }
            });

        return () => {
            controller.abort();
            connection.dispose();
        };
    }, [commitOid, isAuthLoading, model, ownerName, repoName]);

    useEffect(() => {
        activePath.current = path;
        if (isAuthLoading) {
            return;
        }
        if (
            model
                .getSelectedPaths()
                .some((selected) => selected.replace(/\/$/, "") === path)
        ) {
            return;
        }

        const segments = path.split("/");
        const directories = segments
            .slice(0, isDirectory ? segments.length : -1)
            .map((_, index) => segments.slice(0, index + 1).join("/") + "/");
        const target = isDirectory ? path + "/" : path;
        model.closeSearch();
        model.setExpandedPaths([...model.getExpandedPaths(), ...directories]);

        const selectTarget = () => {
            if (activePath.current !== path) {
                return true;
            }
            if (!model.getItem(target)) {
                return false;
            }
            model.restoreSelection([target], target);
            model.scrollToPath(target);
            return true;
        };
        if (selectTarget()) {
            return;
        }

        const unsubscribe = model.subscribe(() => {
            if (activePath.current !== path || model.getItem(target)) {
                unsubscribe();
                selectTarget();
            }
        });
        return unsubscribe;
    }, [isAuthLoading, isDirectory, model, path]);

    if (loadState === "loading") {
        return (
            <p role="status" className="p-2 text-sm">
                Loading files…
            </p>
        );
    }
    if (loadState === "error") {
        return (
            <p role="alert" className="p-2 text-sm">
                Could not load repository files.
            </p>
        );
    }
    return <FileTree model={model} className="size-full" />;
}
