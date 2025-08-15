import log from "../utils/log";

import { type AdminApiClient } from "@shopify/admin-api-client";

/**
 * Logs the current app's access scopes to help debug API permission issues
 * Useful for verifying what permissions the current API token has
 */
export async function logCurrentAppAccessScope(client: AdminApiClient) {
    const accessScopeResponse = await client.request(ACCESS_SCOPE_LIST_QUERY);

    log(accessScopeResponse.data?.currentAppInstallation, "accessScope");

    console.log('Current app access scope logged successfully');
}

const ACCESS_SCOPE_LIST_QUERY = `
        #graphql
        query AccessScopeList {
            currentAppInstallation {
                accessScopes {
                    handle
                }
            }
        }
    ` as const;


