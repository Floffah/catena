import { RepositoryReadme } from "@/components/views/RepositoryReadme";
import { Card, CardContent } from "@catena/ui/components/Card";

import CollapsibleReadme from "./CollapsibleReadme";

export default function HomepageReadme({
    ownerName,
    repoName,
    currentRef,
}: {
    ownerName: string;
    repoName: string;
    currentRef: string;
}) {
    return (
        <Card asChild className="not-has-data-readme-markdown:hidden">
            <article>
                <CardContent>
                    <CollapsibleReadme>
                        <RepositoryReadme
                            ownerName={ownerName}
                            repoName={repoName}
                            currentRef={currentRef}
                        />
                    </CollapsibleReadme>
                </CardContent>
            </article>
        </Card>
    );
}
