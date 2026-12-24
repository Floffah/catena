"use client";

import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { PropsWithChildren, useEffect, useRef, useState } from "react";

import { Button } from "@catena/ui/components/Button";
import { cn } from "@catena/ui/lib/cn";

interface ExpandableContentProps extends PropsWithChildren {
    collapsedHeight?: number;
    expandLabel?: string;
    collapseLabel?: string;
    className?: string;
    headingPrefix?: string;
}

export default function ExpandableContent({
    children,
    collapsedHeight = 560,
    expandLabel = "Show full content",
    collapseLabel = "Collapse content",
    className,
    headingPrefix,
}: ExpandableContentProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const [expanded, setExpanded] = useState(false);
    const [canExpand, setCanExpand] = useState(false);

    const [anchorTarget, setAnchorTarget] = useState<HTMLElement | null>(null);

    useEffect(() => {
        if (!headingPrefix) {
            return;
        }

        const openHeading = () => {
            let hash: string;
            try {
                hash = decodeURIComponent(window.location.hash.slice(1));
            } catch {
                return;
            }
            if (!hash) {
                return;
            }

            const target =
                document.getElementById(hash) ??
                document.getElementById(headingPrefix + hash);
            if (
                target?.id.startsWith(headingPrefix) &&
                contentRef.current?.contains(target)
            ) {
                setExpanded(true);
                setAnchorTarget(target);
            }
        };

        const frame = requestAnimationFrame(openHeading);
        window.addEventListener("hashchange", openHeading);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("hashchange", openHeading);
        };
    }, [headingPrefix]);

    useEffect(() => {
        if (expanded) {
            anchorTarget?.scrollIntoView();
        }
    }, [expanded, anchorTarget]);

    useEffect(() => {
        const content = contentRef.current;

        if (!content) {
            return;
        }

        const updateCanExpand = () => {
            setCanExpand(content.scrollHeight > collapsedHeight + 1);
        };

        updateCanExpand();

        const observer = new ResizeObserver(updateCanExpand);
        observer.observe(content);

        return () => {
            observer.disconnect();
        };
    }, [collapsedHeight]);

    return (
        <div className={cn("relative", className)}>
            <div
                ref={contentRef}
                className={cn(
                    "overflow-hidden transition-[max-height] duration-300 ease-out interpolate-allow",
                    expanded && "max-h-none",
                )}
                style={
                    expanded
                        ? { maxHeight: "max-content" }
                        : { maxHeight: collapsedHeight }
                }
            >
                {children}
            </div>

            {canExpand && (
                <div
                    className={cn(
                        "flex justify-center pt-4",
                        !expanded &&
                            "absolute inset-x-0 bottom-0 bg-linear-to-t from-card via-card/95 to-transparent pt-20",
                    )}
                >
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                            setAnchorTarget(null);
                            setExpanded((value) => !value);
                        }}
                    >
                        {expanded && (
                            <>
                                <IconChevronUp />
                                {collapseLabel}
                            </>
                        )}

                        {!expanded && (
                            <>
                                <IconChevronDown />
                                {expandLabel}
                            </>
                        )}
                    </Button>
                </div>
            )}
        </div>
    );
}
