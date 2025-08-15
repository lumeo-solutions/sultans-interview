import { shopifyApiProject, ApiType } from "@shopify/api-codegen-preset";

const config = {
    projects: {
        default: shopifyApiProject({
            apiType: ApiType.Admin,
            apiVersion: process.env.SHOPIFY_STORE_ADMIN_API_VERSION || "2025-01",
            documents: ["src/**/*.{js,ts}"],
            outputDir: "src/types",
        }),
    },
};

export default config;