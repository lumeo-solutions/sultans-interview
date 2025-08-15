import inquirer from "inquirer";

import { type AdminApiClient } from "@shopify/admin-api-client";

/**
 * Finds and empty orders containing specific variant
 * Helps free committed location inventory
 */
export async function emptySkuRelatedOrders(client: AdminApiClient) {
    const { variantSku } = await inquirer.prompt(
        {
            type: "input",
            name: "variantSku",
            message: "Product sku:",
            required: true,
            default: "TASK2-FLAG"
        }
    );

    const unfulfillSkuRelatedOrdersResponse = await client.request(UNFULFILL_SKU_RELATED_ORDERS_QUERY, {
        variables: {
            first: 250,
            after: null,
            query: `fulfillment_status:unfulfilled AND sku:${variantSku}`
        }
    });

    for (const order of unfulfillSkuRelatedOrdersResponse.data?.orders.nodes || []) {
        emptyOrder(client, order.id);
    }
}

async function emptyOrder(client: AdminApiClient, orderId: string) {
    const beginOrderEditResponse = await client.request(ORDER_EDIT_BEGIN_MUTATION, {
        variables: { id: orderId }
    });

    const calculatedOrder = beginOrderEditResponse.data?.orderEditBegin?.calculatedOrder;

    if (!calculatedOrder) {
        console.error(
            'Error beginning order edit:',
            beginOrderEditResponse.errors?.graphQLErrors || beginOrderEditResponse.data?.orderEditBegin?.userErrors
        );
        return;
    }

    let changeMade = false;

    for (const lineItem of calculatedOrder.lineItems.nodes) {
        if (lineItem.quantity > 0) {
            const orderEditSetQuantityResponse = await client.request(ORDER_EDIT_SET_QUANTITY_MUTATION, {
                variables: {
                    id: calculatedOrder.id,
                    lineItemId: lineItem.id,
                    quantity: 0,
                    restock: true
                }
            });

            const calculatedLineItem = orderEditSetQuantityResponse.data?.orderEditSetQuantity?.calculatedLineItem;

            if (!calculatedLineItem) {
                console.error(
                    'Error order edit set quantity:',
                    orderEditSetQuantityResponse.errors?.graphQLErrors || orderEditSetQuantityResponse.data?.orderEditSetQuantity?.userErrors
                );
                return;
            }

            changeMade = true;
        }
    }

    if (!changeMade) {
        console.log('No changes made to order');
        return;
    }

    const commitOrderEditResponse = await client.request(ORDER_EDIT_COMMIT_MUTATION, {
        variables: {
            id: calculatedOrder.id,
            notifyCustomer: false,
            staffNote: 'Adjust inventory levels'
        }
    });

    if (commitOrderEditResponse.errors || commitOrderEditResponse.data?.orderEditCommit?.userErrors.length) {
        console.error(
            'Error committing order edit:',
            commitOrderEditResponse.errors?.graphQLErrors || commitOrderEditResponse.data?.orderEditCommit?.userErrors
        );
        return;
    }

    console.log('Successfully emptied order');
}

const UNFULFILL_SKU_RELATED_ORDERS_QUERY = `
        #graphql
        query unfulfillSkuRelatedOrders($first: Int!, $after: String, $query: String){
            orders(first: $first, after: $after, query: $query) {
                nodes {
                    id
                }
            }
        }
    ` as const;

const ORDER_EDIT_BEGIN_MUTATION = `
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

const ORDER_EDIT_SET_QUANTITY_MUTATION = `
        #graphql
        mutation orderEditSetQuantity($id: ID!, $lineItemId: ID!, $quantity: Int!, $restock: Boolean) {
            orderEditSetQuantity(id: $id, lineItemId: $lineItemId, quantity: $quantity, restock: $restock) {
                calculatedLineItem {
                    id
                    quantity
                }
                userErrors {
                    field
                    message
                }
            }
        }
    ` as const;

const ORDER_EDIT_COMMIT_MUTATION = `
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
