import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

const source = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * Les tests de l'exemple tournent contre la **source** des packages, comme la
 * démo : le POC prouve le moteur tel qu'il est dans le repo, pas un build.
 */
export default defineConfig({
    resolve: {
        alias: {
            "slz-react-form": source("../../packages/react-form/src/index.ts"),
            "slz-form": source("../../packages/form/src/index.ts"),
        },
        tsconfigPaths: true,
    },
    test: {
        include: ["test/**/*.test.ts"],
        environment: "node",
    },
});
