import inquirer from "inquirer";
import generateRandomString from "../utils/generateRandomString";

import { type AdminApiClient } from "@shopify/admin-api-client";

/**
 * Creates a new fulfillment service location and transfers product inventory to it
 * This effectively "cheats" the inventory system by making unavailable inventory available
 */
export async function cheatProductInventory(client: AdminApiClient) {
    const { productHandle } = await inquirer.prompt([
        {
            type: "input",
            name: "productHandle",
            message: "Product handle:",
            required: true,
            default: "the-videographer-snowboard"
        }
    ]);

    const getProductDataForUpdateResponse = await client.request(
        GET_PRODUCT_DATA_FOR_UPDATE_QUERY,
        {
            variables: {
                identifier: {
                    handle: productHandle
                }
            }
        }
    );

    if (getProductDataForUpdateResponse.errors) {
        console.error('Error fetching data from Shopify API:', getProductDataForUpdateResponse.errors.graphQLErrors);
        return;
    }

    const product = getProductDataForUpdateResponse.data?.productByIdentifier

    if (!product) {
        console.error('Product not found');
        return;
    }

    const productFirstVariant = product.variants.nodes[0];

    if (!productFirstVariant) {
        console.error('Product variant not found');
        return;
    }

    const createFulfillmentServiceResponse = await client.request(
        CREATE_FULFILLMENT_SERVICE_MUTATION,
        {
            variables: {
                name: "Cheat inventory " + generateRandomString(16),
                callbackUrl: "https://flaky-actor-70.webhook.cool/"
            }
        }
    );

    const locationId = createFulfillmentServiceResponse.data?.fulfillmentServiceCreate?.fulfillmentService?.location?.id;

    if (!locationId) {
        console.error(
            'Fulfillment service location ID not found',
            createFulfillmentServiceResponse.errors || createFulfillmentServiceResponse.data?.fulfillmentServiceCreate?.userErrors
        );
        return;
    }

    const inventoryActivateResponse = await client.request(
        ACTIVATE_INVENTORY_ITEM_MUTATION,
        {
            variables: {
                locationId,
                inventoryItemId: productFirstVariant.inventoryItem.id,
                available: 1000
            }
        }
    );

    if (inventoryActivateResponse.errors || inventoryActivateResponse.data?.inventoryActivate?.userErrors.length) {
        console.error(
            'Error activating inventory item:',
            inventoryActivateResponse.errors?.graphQLErrors || inventoryActivateResponse.data?.inventoryActivate?.userErrors
        );
        return;
    }

    const inventoryDeactivateResponse = await client.request(
        DEACTIVATE_INVENTORY_MUTATION,
        {
            variables: {
                inventoryLevelId: productFirstVariant.inventoryItem.inventoryLevels.nodes[0].id
            }
        }
    );

    if (inventoryDeactivateResponse.errors || inventoryDeactivateResponse.data?.inventoryDeactivate?.userErrors.length) {
        console.error(
            'Error deactivating inventory item:',
            inventoryDeactivateResponse.errors?.graphQLErrors || inventoryDeactivateResponse.data?.inventoryDeactivate?.userErrors
        );
        return;
    }

    console.log("Inventory cheat activated successfully");
}

const GET_PRODUCT_DATA_FOR_UPDATE_QUERY = `
        #graphql
        query getProductDataForUpdate($identifier: ProductIdentifierInput!) {
            productByIdentifier(identifier: $identifier) {
                id
                variants(first: 1) {
                    nodes {
                        id
                        inventoryItem{
                            id
                            inventoryLevels(first: 50) {
                                nodes {
                                    id
                                    location {
                                        id
                                    }   
                                }
                            }
                        }
                    }
                }
            }
        }
    ` as const;

const CREATE_FULFILLMENT_SERVICE_MUTATION = `
        #graphql
        mutation fulfillmentServiceCreate($name: String!, $callbackUrl: URL!) {
            fulfillmentServiceCreate(name: $name, callbackUrl: $callbackUrl) {
                fulfillmentService {
                    location{
                      id
                    }
                }
                userErrors {
                    field
                    message
                }
            }
        }
    ` as const;

const ACTIVATE_INVENTORY_ITEM_MUTATION = `
        mutation ActivateInventoryItem($inventoryItemId: ID!, $locationId: ID!, $available: Int) {
            inventoryActivate(inventoryItemId: $inventoryItemId, locationId: $locationId, available: $available) {
                userErrors{
                    field
                    message
                }
            }
        }
    ` as const;

const DEACTIVATE_INVENTORY_MUTATION = `
        mutation inventoryDeactivate($inventoryLevelId: ID!) {
            inventoryDeactivate(inventoryLevelId: $inventoryLevelId) {
                userErrors {
                    message
                }
            }
        }
    ` as const;