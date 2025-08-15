import { type AdminApiClient } from "@shopify/admin-api-client";
import inquirer from "inquirer";

/**
 * Adds a line item to an existing order by starting an order edit session
 * This "cheats" by modifying orders after they've been placed
 */
export async function cheatOrder(client: AdminApiClient) {
    const { orderId } = await inquirer.prompt([
        {
            type: "input",
            name: "orderId",
            message: "Order ID:",
            required: true,
            default: "gid://shopify/Order/6688826228851"
        }
    ]);

    const beginOrderEditResponse = await client.request(
        BEGIN_ORDER_EDIT_MUTATION,
        {
            variables: {
                id: orderId
            }
        }
    );

    const calculatedOrder = beginOrderEditResponse.data?.orderEditBegin?.calculatedOrder;

    if (!calculatedOrder) {
        console.error(
            'Error beginning order edit:',
            beginOrderEditResponse.errors?.graphQLErrors || beginOrderEditResponse.data?.orderEditBegin?.userErrors
        );
        return;
    }

    const { variantId, quantity } = await inquirer.prompt([
        {
            type: "input",
            name: "variantId",
            message: "Variant ID:",
            required: true,
            default: "gid://shopify/ProductVariant/42795733614707"
        },
        {
            type: "input",
            name: "quantity",
            message: "Quantity:",
            validate: function (value) {
                return isNaN(Number(value)) ?
                    'Please enter a valid number for your quantity.' :
                    true;
            },
            required: true,
            default: "1"
        }
    ]);

    const orderEditAddVariantResponse = await client.request(
        ORDER_EDIT_ADD_VARIANT_MUTATION,
        {
            variables: {
                id: calculatedOrder.id,
                variantId: variantId,
                quantity: quantity
            }
        }
    );

    if (orderEditAddVariantResponse.errors || orderEditAddVariantResponse.data?.orderEditAddVariant?.userErrors.length) {
        console.error(
            'Error adding variant to order edit:',
            orderEditAddVariantResponse.errors?.graphQLErrors || orderEditAddVariantResponse.data?.orderEditAddVariant?.userErrors
        );
        return;
    }

    const commitOrderEditResponse = await client.request(
        COMMIT_ORDER_EDIT_MUTATION,
        {
            variables: {
                id: calculatedOrder.id,
                notifyCustomer: false,
                staffNote: 'Adjust inventory levels'
            }
        }
    );

    if (commitOrderEditResponse.errors || commitOrderEditResponse.data?.orderEditCommit?.userErrors.length) {
        console.error(
            'Error committing order edit:',
            commitOrderEditResponse.errors?.graphQLErrors || commitOrderEditResponse.data?.orderEditCommit?.userErrors
        );
        return;
    }

    console.log('Successfully cheated order');
}

const BEGIN_ORDER_EDIT_MUTATION = `
        #graphql
        mutation orderEditBegin($id: ID!) {
            orderEditBegin(id: $id) {
                calculatedOrder {
                    id
                    lineItems(first: 250) {
                        nodes {
                            id
                            quantity
                        }
                    }
                }
                userErrors {
                    field
                    message
                }
            }
        }
    ` as const;

const ORDER_EDIT_ADD_VARIANT_MUTATION = `
        #graphql
        mutation orderEditAddVariant($id: ID!, $variantId: ID!, $locationId: ID, $quantity: Int!, $allowDuplicates: Boolean) {
            orderEditAddVariant(id: $id, variantId: $variantId, locationId: $locationId, quantity: $quantity, allowDuplicates: $allowDuplicates) {
                calculatedLineItem {
                    id
                    quantity
                }
                calculatedOrder {
                    id
                    lineItems(first: 250) {
                        nodes {
                            id
                            quantity
                        }
                    }
                }
                userErrors {
                    field
                    message
                }
            }
        }
    ` as const;

const COMMIT_ORDER_EDIT_MUTATION = `
        #graphql
        mutation orderEditCommit($id: ID!, $notifyCustomer: Boolean, $staffNote: String) {
            orderEditCommit(id: $id, notifyCustomer: $notifyCustomer, staffNote: $staffNote) {
                userErrors {
                    field
                    message
                }
            }
        }
    ` as const;
