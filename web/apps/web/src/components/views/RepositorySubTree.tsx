import { RepositoryFileList } from "@/components/views/RepositoryHomepage/RepositoryFileList";
import { RepositoryReadme } from "@/components/views/RepositoryReadme";
import { Card, CardContent } from "@catena/ui/components/Card";

export default async function RepositorySubTree({
    ownerName,
    repoName,
    branch,
    path,
}: {
    ownerName: string;
    repoName: string;
    branch: string;
    path: string;
}) {
    return (
        <main className="flex flex-col gap-4">
            <RepositoryFileList
                ownerName={ownerName}
                repoName={repoName}
                currentRef={branch}
                path={path}
            />

            <Card asChild className="not-has-data-readme-markdown:hidden">
                <article>
                    <CardContent>
                        <RepositoryReadme
                            ownerName={ownerName}
                            repoName={repoName}
                            currentRef={branch}
                            path={path}
                        />
                    </CardContent>
                </article>
            </Card>
        </main>
    );
}
