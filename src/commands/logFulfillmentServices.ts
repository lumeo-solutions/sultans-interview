import log from "../utils/log";

import { type AdminApiClient } from "@shopify/admin-api-client";

/**
 * Logs all fulfillment services configured for the store
 * Useful for debugging inventory and shipping configuration
 */
export async function logFulfillmentServices(client: AdminApiClient) {
    const fulfillmentServicesResponse = await client.request(SHOP_FULFILLMENT_SERVICES_QUERY);

    log(fulfillmentServicesResponse.data?.shop, "fulfillmentServices");

    console.log('Fulfillment services logged successfully');
}

const SHOP_FULFILLMENT_SERVICES_QUERY = `
        #graphql
        query shopFulfillmentServices {
            shop {
                fulfillmentServices {
                    id
                    serviceName
                    handle
                    callbackUrl
                    inventoryManagement
                    location{
                        id
                    }
                }
            }
        }
    ` as const;

