import log from "../utils/log";

import { type AdminApiClient } from "@shopify/admin-api-client";

/**
 * Logs unfulfilled orders containing a specific SKU (TASK2-FLAG)
 * Helps track orders that haven't been shipped yet
 */
export async function logUnfulfillOrders(client: AdminApiClient) {
    const unfulfillOrderResponse = await client.request(UNFULFILL_ORDER_QUERY, {
        variables: { first: 250, after: null }
    });

    log(unfulfillOrderResponse.data?.orders);

    console.log('Unfulfilled orders logged successfully');
}

const UNFULFILL_ORDER_QUERY = `
        #graphql
        query unfulfillOrder($first: Int!, $after: String){
            orders(first: $first, after: $after, query: "sku:TASK2-FLAG") {
                edges {
                    node {
                        id
                        lineItems(first: 250){
                            nodes {
                                currentQuantity
                                product{
                                    id
                                    handle
                                    title
                                }
                            }
                        }
                    }
                }
            }
        }
    ` as const;