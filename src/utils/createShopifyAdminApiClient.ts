import { createAdminApiClient } from "@shopify/admin-api-client";

/**
 * Creates a Shopify Admin API client with the provided credentials
 * @param storeDomain - The Shopify store domain (e.g., "store.myshopify.com")
 * @param accessToken - The admin API access token
 * @returns Configured Shopify Admin API client
 */
export default function createShopifyAdminApiClient(storeDomain: string, accessToken: string) {
    return createAdminApiClient({
        storeDomain,
        apiVersion: process.env.SHOPIFY_STORE_ADMIN_API_VERSION || '2025-01',
        accessToken,
    });
}