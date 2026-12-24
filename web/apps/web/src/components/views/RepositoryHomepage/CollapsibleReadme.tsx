"use client";

import {
    type PropsWithChildren,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";

import ExpandableContent from "@catena/ui/components/ExpandableContent";

export default function CollapsibleReadme({ children }: PropsWithChildren) {
    const readmeRef = useRef<HTMLDivElement>(null);
    const [expanded, setExpanded] = useState<boolean>();
    const [target, setTarget] = useState<HTMLElement | null>(null);

    useEffect(() => {
        const openHeading = (scrollToHeading: boolean) => {
            let fragment: string;
            try {
                fragment = decodeURIComponent(window.location.hash.slice(1));
            } catch {
                return;
            }

            if (!fragment) {
                return;
            }

            const heading = document.getElementById(fragment);
            if (
                heading?.matches("h1, h2, h3, h4, h5, h6") &&
                readmeRef.current?.contains(heading)
            ) {
                setTarget(scrollToHeading ? heading : null);
                setExpanded(true);
            }
        };

        // The browser handles the initial fragment and restores scroll on reload.
        openHeading(false);
        const onHashChange = () => openHeading(true);
        window.addEventListener("hashchange", onHashChange);
        return () => window.removeEventListener("hashchange", onHashChange);
    }, []);

    useLayoutEffect(() => {
        if (expanded) {
            target?.scrollIntoView();
        }
    }, [expanded, target]);

    return (
        <div ref={readmeRef}>
            <ExpandableContent
                expanded={expanded ?? false}
                onExpandedChange={(nextExpanded) => {
                    setTarget(null);
                    setExpanded(nextExpanded);
                }}
                contentClassName={
                    expanded === undefined
                        ? "[&:has(:is(h1,h2,h3,h4,h5,h6):target)]:max-h-none!"
                        : target
                          ? "transition-none!"
                          : undefined
                }
            >
                {children}
            </ExpandableContent>
        </div>
    );
}
