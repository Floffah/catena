import {
    database,
    defineRailway,
    github,
    preserve,
    project,
    service,
    volume,
} from "railway/iac";

const repo = "Floffah/catena";
const region = "europe-west4-drams3a";
const domain = "oncatena.com";
const apiDomain = `api.${domain}`;
const port = 8080;
const migrations = "/app/data/migrations";
const postgresImage = "ghcr.io/railwayapp-templates/postgres-ssl:18.7";

export default defineRailway(() => {
    const replicas = { [region]: 1 };
    const volumeSettings = {
        region,
        sizeMB: 5000,
        allowOnlineResize: true,
        alerts: { usage: { "80": {}, "95": {}, "100": {} } },
    };

    // Keep the existing managed database and its Railway-provisioned mount.
    const postgres = database("Postgres", "postgres", {
        image: postgresImage,
        defaultMountPath: "/var/lib/postgresql/data",
        region,
    });
    postgres.networking = { privateNetworkEndpoint: "postgres" };
    const postgresVolume = volume("postgres-volume", volumeSettings);
    const gitVolume = volume("web-volume", volumeSettings);

    const backend = service("backend", {
        source: github(repo, { branch: "main", checkSuites: true }),
        build: {
            builder: "DOCKERFILE",
            buildEnvironment: "V3",
            dockerfilePath: "deployments/api.Dockerfile",
            watchPatterns: [
                ".dockerignore",
                "api/**",
                "build.go",
                "cmd/**",
                "data/**",
                "go.*",
                "internal/**",
                "pkg/**",
                "tern.conf",
                "deployments/api*",
            ],
        },
        preDeploy: `tern migrate --migrations ${migrations}`,
        healthcheck: "/v1/healthz",
        healthcheckTimeout: 100,
        deploy: { restartPolicyType: "ALWAYS", sleepApplication: true },
        replicas,
        domains: [{ domain: apiDomain, port }],
        volumeMounts: { "/var/lib/catena/git": gitVolume },
        env: {
            CLERK_FRONTEND_API_URL: preserve(),
            CLERK_PUBLISHABLE_KEY: preserve(),
            CLERK_SECRET_KEY: preserve(),
            CORS_ALLOWED_ORIGINS: `https://${domain}`,
            RAW_SESSION_ALLOWED_ORIGINS: `https://${domain}`,
            DATABASE_URL: postgres.env.DATABASE_URL,
            TERN_MIGRATIONS: migrations,
        },
    });

    const frontend = service("frontend", {
        source: github(repo, {
            branch: "main",
            checkSuites: true,
            rootDirectory: "/",
        }),
        build: {
            builder: "DOCKERFILE",
            buildEnvironment: "V3",
            dockerfilePath: "deployments/frontend.Dockerfile",
            watchPatterns: [
                ".dockerignore",
                "bun.lock",
                "package.json",
                "web/**",
                "deployments/frontend*",
            ],
        },
        healthcheck: "/healthz",
        deploy: { restartPolicyType: "ALWAYS", sleepApplication: true },
        replicas,
        env: {
            CLERK_SECRET_KEY: preserve(),
            NEXT_PUBLIC_CATENA_INSTANCE_URL: `https://${apiDomain}`,
            NEXT_PUBLIC_CLERK_DOMAIN: preserve(),
            NEXT_PUBLIC_CLERK_FRONTEND_API_URL: preserve(),
            NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: preserve(),
            NEXT_TELEMETRY_DISABLED: "1",
        },
    });

    const caddy = service("Caddy", {
        source: github(repo, { branch: "main", checkSuites: false }),
        build: {
            builder: "DOCKERFILE",
            buildEnvironment: "V3",
            dockerfilePath: "deployments/proxy.Dockerfile",
            watchPatterns: [
                ".dockerignore",
                "bun.lock",
                "package.json",
                "deployments/Caddyfile",
                "deployments/proxy*",
                "web/apps/*/package.json",
                "web/apps/wake/**",
                "web/packages/*/package.json",
                "web/packages/ui/src/**",
            ],
        },
        healthcheck: "/_catena/healthz",
        deploy: {
            restartPolicyType: "ON_FAILURE",
            restartPolicyMaxRetries: 3,
            sleepApplication: true,
        },
        replicas,
        domains: [
            { domain, port },
            { domain: `www.${domain}`, port },
        ],
        networking: { privateNetworkEndpoint: "caddy" },
        env: {
            CATENA_API_UPSTREAM: `http://${backend.env.RAILWAY_PRIVATE_DOMAIN}:${port}`,
            CATENA_DOMAIN: domain,
            CATENA_WEB_UPSTREAM: `http://${frontend.env.RAILWAY_PRIVATE_DOMAIN}:${port}`,
            PORT: String(port),
        },
    });

    return project("catena", {
        resources: [
            postgres,
            postgresVolume,
            gitVolume,
            backend,
            frontend,
            caddy,
        ],
    });
});
