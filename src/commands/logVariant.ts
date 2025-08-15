import inquirer from "inquirer";
import log from "../utils/log";

import { type AdminApiClient } from "@shopify/admin-api-client";

/**
 * Logs detailed information about a product variant including inventory levels
 * Useful for debugging product and inventory issues
 */
export async function logVariant(client: AdminApiClient) {
    const { productHandle } = await inquirer.prompt([
        {
            type: "input",
            name: "productHandle",
            message: "Product handle:",
            required: true,
            default: "the-videographer-snowboard"
        }
    ]);
    const productDetailsResponse = await client.request(PRODUCT_BY_HANDLE_QUERY, {
        variables: { identifier: { handle: productHandle } }
    });

    if (productDetailsResponse.errors) {
        console.error('Error fetching data from Shopify API:', productDetailsResponse.errors.graphQLErrors);
        return;
    }

    const productFirstVariant = productDetailsResponse.data?.productByIdentifier?.variants.nodes[0];

    if (!productFirstVariant) {
        console.error('Product variant not found');
        return;
    }

    log(productFirstVariant, 'productFirstVariant');

    console.log('Product variant logged successfully');
}

const PRODUCT_BY_HANDLE_QUERY = `
        #graphql
        query productByHandle($identifier: ProductIdentifierInput!) {
            productByIdentifier(identifier: $identifier) {
                id
                title
                tracksInventory
                variants(first: 1) {
                    nodes {
                        id
                        sku
                        inventoryItem {
                            id
                            tracked
                            inventoryLevels(first: 50) {
                                nodes {
                                    id
                                    location {
                                        id
                                    }
                                    quantities(names: ["available", "incoming", "committed", "damaged", "on_hand", "quality_control", "reserved", "safety_stock"]) {
                                        name
                                        quantity
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    ` as const;
