# Catena

Open source modern git server. My attempt at making a GitHub-like system. Catena is experimental for now. The goal is to build a fast, modern, self-hostable social Git platform with a great developer experience and a clean web UI.

The UI currently sucks, my main focus is making it functional and building the core features, but eventually I want to make it look nice too.

Links:
- [Production Instance](https://www.oncatena.com)
- [API Docs](https://api.oncatena.com/docs)
- [Catena mirror on Catena](https://www.oncatena.com/floffah/catena)

## Contents

<!-- BEGIN GENERATED CONTENTS (run just readme to update) -->
- [What makes Catena different](#what-makes-catena-different)
- [Roadmap](#roadmap)
- [Goals](#goals)
- [Deployment](#deployment)
  - [Railway](#railway)
    - [Railway changes through GitHub](#railway-changes-through-github)
- [Future architecture](#future-architecture)
<!-- END GENERATED CONTENTS -->

## What makes Catena different

Catena is not intended to become a smaller copy of an all-in-one forge. Its direction is a composable, Git-native social development platform: keep the core forge focused, integrate excellent specialist tools, and make repositories portable across hosts and workflows.

The currently working foundation includes self-hostable filesystem-backed Git repositories, standard Git-over-HTTP clone/fetch/push, an OpenAPI product API, a web repository browser, account and token management, and an intentionally small issue tracker. The more distinctive capabilities below are planned unless they are marked complete in the roadmap:

- **Composable instead of all-in-one:** Keep built-in issue tracking focused on triage, then provide first-class integrations with dedicated project-management, diff, code-review, CI, and deployment tools such as Linear, grapharc, diffs.com, trees.software, Depot, Blacksmith, Render, Fly.io, and Vercel. [FR-008, FR-009, FR-011, FR-012, FR-015]
- **Git-native workflows beyond the web UI:** Let repositories configure themselves with `catenarc`, create repositories by pushing, and accept mail-in patches as pull requests. [FR-020, FR-021, FR-049]
- **Agent-native collaboration:** Make AI review, agent task offload, agent-powered triage, and quick snippet-sharing first-class capabilities across the collaboration workflow. [FR-023, FR-024, FR-025, FR-026]
- **Portable and interoperable repositories:** Support import, export, and mirroring across other Git hosts so projects are not trapped on Catena. [FR-041]
- **A social network that can outgrow one host:** Allow people to run their own Catena backend while participating in a shared global network of repositories, users, and organisations. [FR-042]

## Roadmap

in rough order of priority:
- [x] Authentication [FR-003]
- [x] Create repo [FR-001]
- [x] Clone / fetch / push to repo with git-http-backend [FR-002]
- [x] Git authentication [FR-003]
- [x] Web repo browser [FR-006, FR-007]
- [x] Product API foundation [FR-005]
- [x] Database foundation [FR-004]
- [x] Manage account & tokens [FR-003]
- [x] Issues <- at this point a production deployment will be created [FR-008]
- [ ] Pull requests [FR-010]
  - [ ] Diff rendering [FR-011]
  - [ ] Code review UI [FR-012]
  - [ ] Review approvals and requested changes [FR-012]
  - [ ] Merge strategies [FR-013]
- [ ] Notifications [FR-034]
  - [ ] Mentions [FR-034]
- [ ] Project/activity feeds <- at this point the project is considered minimally viable [FR-034]
- [ ] Webhooks [FR-017]
- [ ] Repository events [FR-017]
- [ ] Post-receive processing [FR-017]
- [ ] External project management integrations [FR-009]
- [ ] Third-party API and automation surface [FR-019]
- [ ] CI/CD integration model [FR-014]
- [ ] First-party CI/pipeline runner [FR-014]
- [ ] SSE/Realtime CI updates [FR-050]
- [ ] External CI integrations [FR-015]
- [ ] External deployment integrations [FR-015]
- [ ] Status checks [FR-016]
- [ ] Release management <- at this point the project is considered at v1.0 [FR-035]
  - [ ] Release notes [FR-035]
  - [ ] Changelog generation [FR-036]
  - [ ] Milestone management [FR-036]
  - [ ] Release artifact management [FR-037]
- [ ] UI Overhaul [FR-006]
- [ ] SSE/Realtime issues & PR updates [FR-050]
- [ ] `catena` CLI tool [FR-018]
  - [ ] CLI login [FR-018]
  - [ ] Git credential helper integration [FR-018]
  - [ ] CLI repository management [FR-018]
  - [ ] CLI token management [FR-018]
- [ ] Proper docs [FR-043]
- [ ] Production volume mounting [FR-044]
- [ ] Advanced object storage [FR-028]
  - [ ] LFS support [FR-028]
  - [ ] Backups [FR-028]
- [ ] Repository sharding strategy [FR-027]
- [ ] Multi-replica Git serving strategy [FR-027]
- [ ] Background job runner [FR-045]
- [ ] Metrics and analytics [FR-046]
- [ ] Rate limiting [FR-047]
- [ ] Secret scanning [FR-030]
- [ ] Abuse prevention [FR-030]
- [ ] Error tracking [FR-048]
- [ ] `catenarc` repository configuration [FR-020]
- [ ] Push-based repository creation [FR-021]
- [ ] Mail-in patch support for pull requests [FR-049]
- [ ] Fork support [FR-022]
- [ ] AI pull request review [FR-023]
- [ ] Agent task offload [FR-024]
- [ ] Agent-powered triage [FR-025]
- [ ] code.storage snippet sharing [FR-026]
- [ ] Organisation management [FR-029]
- [ ] Team management [FR-029]
- [ ] Repository collaborators and access control [FR-029]
- [ ] Branch rules [FR-030]
- [ ] Pull request requirements [FR-030]
- [ ] Repository visibility controls [FR-030]
- [ ] System-wide code search [FR-031]
- [ ] Trending explore page [FR-032]
- [ ] Algorithmic explore page [FR-032]
- [ ] User profiles [FR-033]
- [ ] Following users [FR-033]
- [ ] Starring repositories [FR-033]
- [ ] Audit logs [FR-038]
- [ ] Dependency management [FR-039]
- [ ] Dependency graphs [FR-039]
- [ ] Vulnerability scanning [FR-040]
- [ ] Repository import [FR-041]
- [ ] Repository export [FR-041]
- [ ] Repository mirroring [FR-041]
- [ ] Distributed Catena backend instances [FR-042]
- [ ] Global repository network [FR-042]

## Goals

In no order. Features marked with \* are differentiating features. All of these features are core to the vision of Catena
- **FR-001** Host filesystem-backed bare Git repositories.
- **FR-002** Provide Git-over-HTTP clone, fetch, and push.
- **FR-003** Authenticate users with Clerk and manage Catena Git access tokens.
- **FR-004** Store product data in Postgres.
- **FR-005** Expose an OpenAPI HTTP/JSON product API.
- **FR-006** Provide a Next.js web UI for repository creation and browsing.
- **FR-007** Support repository README, tree, branch, commit, and path resolution views. Render `.md` and `.markdown` files in the repository browser.
- **FR-008** Have an intentionally limited issue tracker for triage NOT project management.
- **FR-009** \* Provide first-class integration with external project management tools like grapharc or Linear.
- **FR-010** Provide a pull request system.
- **FR-011** \* Use diffs.com for diff rendering.
- **FR-012** \* Use trees.software for code review UI.
- **FR-013** Support squash, rebase, and merge commit merge strategies.
- **FR-014** Provide native CI/CD pipelines with provided and self-hostable runners.
- **FR-015** \* Provide first-class integrations with external CI/CD and deployment tools like Depot, Blacksmith, Render, Fly.io, and Vercel.
- **FR-016** Support status checks and a GitHub-like commit status API for CI/CD integration.
- **FR-017** Support webhooks, repository events, and post-receive processing for custom workflows.
- **FR-018** Provide a `catena` CLI tool for repository management, token management, and Git credential helper integration.
- **FR-019** Provide a robust API for third-party integrations and automation.
- **FR-020** \* Allow `catenarc` configuration files for file-based repository configuration in addition to UI configuration.
- **FR-021** \* Support push-based repository creation in addition to UI-based repository creation.
- **FR-022** Support repository forks.
- **FR-023** Provide first-class AI review for pull requests.
- **FR-024** Provide first-class agent task offload.
- **FR-025** \* Provide agent-powered triage and issue management.
- **FR-026** \* Provide agentic support features like code.storage for quick iteration and snippet sharing.
- **FR-027** Support repository sharding and multi-replica Git serving strategies for scalability.
- **FR-028** Support advanced object storage strategies for LFS, backups, and large repositories.
- **FR-029** Provide organisation and team management features for access control and collaboration.
- **FR-030** Provide repository security features including branch rules, pull request requirements, secret scanning, visibility, abuse prevention, and other security features.
- **FR-031** Provide system-wide code search.
- **FR-032** Provide trending and algorithmic explore pages.
- **FR-033** Provide user profiles and social features like following, starring, and forking.
- **FR-034** Provide notifications and activity feeds for PRs, issues, reviews, comments, repository activity, releases, and followed users.
- **FR-035** Provide release management features including release notes.
- **FR-036** Provide changelog generation and milestone management.
- **FR-037** Provide release artifact management.
- **FR-038** Provide audit logs.
- **FR-039** Provide dependency management and dependency graphs.
- **FR-040** Provide vulnerability scanning.
- **FR-041** \* Support import, export, and mirroring to and from other Git hosting platforms like GitHub, GitLab, and Bitbucket.
- **FR-042** \* Allow distribution of Git servers so users can run their own Catena backend instance and participate in the same global network of repositories, users, and organisations.
- **FR-043** Provide proper user, API, operator, and contributor documentation.
- **FR-044** Support production storage deployment with mounted Git volumes.
- **FR-045** Provide a background job runner for async platform work.
- **FR-046** Provide metrics, analytics, and observability.
- **FR-047** Provide rate limiting.
- **FR-048** Provide error tracking.
- **FR-049** \* Support mail-in patches (formatted manually via `git diff` OR automatically via `git format-patch`) for repositories to open pull requests.
- **FR-050** Realtime capabilities on issue, pull request, and CI pages.

## Deployment

Catena is not currently production ready. See [CONTRIBUTING.md](CONTRIBUTING.md) if you're interested in contributing or running a development instance.

There are no official templates or deployment paths for self-hosting, but the puzzle pieces do exist.

Catena currently has two main components:
- The frontend server (`@catena/web` in [`web/apps/web`](web/apps/web)) runs Next.js and provides Clerk login and token management.
- The backend - serves the API and Git http backend
  - Requires a postgres 18 or above database
  - Requires a persistent volume (at `/var/lib/catena/git` if using Docker) for storing bare Git repositories

The Caddy image includes the static Astro wake-up page from [`@catena/wake`](web/apps/wake). Caddy checks API readiness before forwarding browser page requests to Next.js. While an upstream is unavailable, it serves the wake page at the requested URL with HTTP `503`. The page retries for a limited time and offers a manual retry. API, raw file, and Git routes keep their upstream responses.

Run `bun run --cwd web/apps/wake test` to build the page and test the fallback against a local Caddy binary. Set `CADDY_BIN` if Caddy is outside `PATH`.

[`@catena/ui`](web/packages/ui) exports the React components and Tailwind theme used by both web apps. The Astro build renders its shared components to static HTML and inlines the stylesheet so Caddy can serve the page without extra assets.

Run `bun run build:frontend` from the repository root to build both web apps through Turborepo with local caching. Add `--filter=@catena/web` or `--filter=@catena/wake` to build a single app.

For the best user experience, the frontend and backend should sit behind a reverse proxy like haproxy, traefik, or our choice: caddy. A Caddyfile is provided in the `deployments` directory for a reference configuration. This is how the official production instance allows user to browse the site at `oncatena.com` and to clone from `https://oncatena.com/author/repo` at the same time.

For deploying all of the above we provide a `frontend`, `api`, and `proxy` Dockerfile in the `deployments` directory. Currently there is no docker compose file to orchestrate these but it's planned for individuals looking to self-host a basic instance.
These containers don't rely on any more information than is in the example .env files, except for the variables used in the Caddyfile.

Caddy routes same-origin repository Markdown image requests under `/raw/` directly to the Go backend. Set `RAW_SESSION_ALLOWED_ORIGINS` on the backend to the trusted web origin or comma-separated origins that issue Clerk browser sessions, such as `https://oncatena.com`. This lets private repository images use the browser session cookie.
The raw image endpoint streams images up to 5 MiB from Git and returns `403 Forbidden` for larger images after checking repository access.

### Railway

The official Railway project is defined in [`.railway/railway.ts`](.railway/railway.ts).
The wake-up page is available once Caddy itself is awake. Caddy’s Railway health check uses `/_catena/healthz`, which Caddy serves directly.
It manages the backend, frontend, Caddy, Postgres, and their persistent volumes.
Caddy serves `oncatena.com` and redirects `www.oncatena.com`. The backend also
serves `api.oncatena.com`. Railway stores the Clerk variables referenced by
`preserve()`. Set those variables on the corresponding services when setting
up a new environment.

Manage the Postgres image update policy in Railway under **Postgres → Settings
→ Source → Configure Auto Updates**. Catena production uses **Patch** updates
with the **Night** window (02:00–06:00 UTC daily). Railway IaC skips comparisons
of the database update policy when the image tag matches. After Railway updates
the image, sync the pinned Postgres tag in `.railway/railway.ts` before applying
another IaC plan so it does not revert the patch. See the
[Railway image auto updates guide](https://docs.railway.com/deployments/image-auto-updates).

Use Bun 1.5.0, Railway CLI 5.91.2 or newer, and Node.js 26 LTS. From the
repository root, install the IaC SDK and link the existing project and environment.

```sh
bun install --cwd .railway --frozen-lockfile
railway link --project catena --environment production
railway config plan
```

For the first cutover, run `railway config migrate status` to confirm that the
legacy config paths are on `backend`, `frontend`, and `Caddy`. Run
`railway config migrate cutover` to clear those paths in the linked environment,
then review a saved plan from the committed IaC before applying it.

```sh
plan_dir=$(mktemp -d)
railway config plan --out "$plan_dir/catena-railway-plan.json"
railway config apply --plan "$plan_dir/catena-railway-plan.json"
```

Confirm the plan keeps both existing volumes attached and preserves the Postgres
service and its credentials. Apply before merging the TOML deletions into
`main`. Coordinate the cutover and apply in one deployment window. Railway can
deploy a new commit on `main` using dashboard settings if it arrives between
those steps. The CLI's `railway config migrate undo` restores the legacy paths
using the local cutover snapshot if the cutover must be reversed while `main`
still contains the TOML files.

See the [Railway IaC migration guide](https://docs.railway.com/infrastructure-as-code#migrating-from-config-as-code)
for the cutover procedure.

#### Railway changes through GitHub

The [Railway workflow](.github/workflows/railway-config.yml) evaluates
`.railway/railway.ts` on pull requests without Railway credentials. A push to
`main` that changes `.railway/` or the workflow runs a fresh production plan
and applies it in the same job. The plan stays on the runner. Destructive
plans require a separate manual apply.

Restrict the GitHub `production` environment to the `main` branch. Store a
Railway project token scoped to Catena's production environment as
`RAILWAY_PRODUCTION_TOKEN` in that GitHub environment. Remove any superseded
`RAILWAY_TOKEN` repository secret from the earlier workflow. For a live plan
before merging, run `railway config plan` locally.

The current infrastructure shape is roughly:

```mermaid
C4Container
title Catena Current Infrastructure

Person(developer, "Developer", "Browses repositories, manages account settings, and uses Git.")
System_Ext(gitClient, "Git client", "git CLI or compatible Git client.")
System_Ext(clerk, "Clerk", "Hosted authentication, sessions, and user profile management.")

System_Boundary(catena, "Catena") {
    Container(proxy, "Caddy reverse proxy", "Caddy", "Single public entrypoint for web, API, and Git-over-HTTP traffic.")
    Container(web, "Frontend", "Next.js standalone server", "Renders the web UI, handles SSR, and integrates Clerk on the product surface.")
    Container(api, "Backend", "Go API and Git HTTP server", "Serves the OpenAPI product API and Git smart HTTP using git-http-backend.")
    ContainerDb(postgres, "Postgres", "Postgres 18+", "Stores users, repositories, issues, access tokens, and product metadata.")
    ContainerDb(gitVolume, "Git repository volume", "Persistent filesystem volume", "Stores filesystem-backed bare Git repositories.")
}

Rel(developer, proxy, "Browses Catena", "HTTPS")
Rel(developer, gitClient, "Runs clone, fetch, and push commands")
Rel(gitClient, proxy, "Uses https://oncatena.com/{owner}/{repo}", "Git smart HTTP")

Rel(proxy, web, "Routes normal web pages", "HTTP")
Rel(proxy, api, "Routes /v1/* API, /raw/* images, and Git repository paths", "HTTP")

Rel(web, api, "Fetches product data during SSR and client interactions", "HTTP/JSON")
Rel(web, clerk, "Authenticates users and manages account UI", "Clerk SDK")

Rel(api, clerk, "Verifies authenticated sessions", "Clerk middleware/JWKS")
Rel(api, postgres, "Reads and writes product data", "pgx/sqlc")
Rel(api, gitVolume, "Creates, reads, clones, fetches, and pushes bare repositories", "Git binary and git-http-backend")
```

## Future architecture

A crude diagram of what the architecture would likely evolve into should Catena's userbase grow significantly and require scaling beyond a single backend instance[^1]:

![Future Architecture](./assets/future-architecture.png)

[^1]: Excludes monitoring for simplicity
