"use client";

import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { PropsWithChildren, useEffect, useRef, useState } from "react";

import { Button } from "@catena/ui/components/Button";
import { cn } from "@catena/ui/lib/cn";

interface ExpandableContentProps extends PropsWithChildren {
    collapsedHeight?: number;
    className?: string;
    contentClassName?: string;
    expanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
}

export default function ExpandableContent({
    children,
    collapsedHeight = 560,
    className,
    contentClassName,
    expanded: controlledExpanded,
    onExpandedChange,
}: ExpandableContentProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const [internalExpanded, setInternalExpanded] = useState(false);
    const expanded = controlledExpanded ?? internalExpanded;
    const [canExpand, setCanExpand] = useState(false);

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
                    contentClassName,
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
                        aria-expanded={expanded}
                        onClick={() => {
                            if (controlledExpanded === undefined) {
                                setInternalExpanded(!expanded);
                            }
                            onExpandedChange?.(!expanded);
                        }}
                    >
                        {expanded && (
                            <>
                                <IconChevronUp />
                                Collapse
                            </>
                        )}

                        {!expanded && (
                            <>
                                <IconChevronDown />
                                Show full content
                            </>
                        )}
                    </Button>
                </div>
            )}
        </div>
    );
}
