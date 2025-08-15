import inquirer from "inquirer";

/**
 * Prompts user for Shopify store credentials (domain and admin API token)
 * Uses environment variables as defaults if available
 * @returns Promise containing storeDomain and storeAdminApiAccessToken
 */
export default async function promptForStoreCredentials() {
    return inquirer.prompt([
        {
            type: "input",
            name: "storeDomain",
            message: "Store Domain:",
            required: true,
            default: process.env.DEFAULT_SHOPIFY_STORE_DOMAIN || ""
        },
        {
            type: "input",
            name: "storeAdminApiAccessToken",
            message: "Store admin api access token:",
            required: true,
            default: process.env.DEFAULT_SHOPIFY_STORE_ADMIN_API_TOKEN || ""
        },
    ]);
}