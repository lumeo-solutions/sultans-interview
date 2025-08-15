import inquirer from "inquirer";
import {
    cheatOrder,
    cheatProductInventory,
    emptySkuRelatedOrders,
    logCurrentAppAccessScope,
    logFulfillmentServices,
    logUnfulfillOrders,
    logVariant,
    top50SpenderWithTagTask1AndLevel3ToCsv
} from "./commands"
import promptForStoreCredentials from "./utils/promptForStoreCredentials";
import createShopifyAdminApiClient from "./utils/createShopifyAdminApiClient";
import { AdminApiClient } from "@shopify/admin-api-client";

/**
 * Main function that displays an interactive menu and executes selected commands
 */
async function run() {
    const commands: Record<string, (client: AdminApiClient) => Promise<void>> = {
        "Cheat order": cheatOrder,
        "Cheat product inventory": cheatProductInventory,
        "Empty SKU related orders": emptySkuRelatedOrders,
        "Top 50 spenders with tag task1 and level3 to csv": top50SpenderWithTagTask1AndLevel3ToCsv,
        "Log variant": logVariant,
        "Log unfulfill orders": logUnfulfillOrders,
        "Log fulfillment services": logFulfillmentServices,
        "Log current access scope": logCurrentAppAccessScope,
    };
    let isRunning = true;

    try {
        const { storeDomain, storeAdminApiAccessToken } = await promptForStoreCredentials();
        const client = createShopifyAdminApiClient(storeDomain, storeAdminApiAccessToken);

        while (isRunning) {
            const command =
                (
                    await inquirer.prompt([
                        {
                            type: "list",
                            name: "command",
                            message: "Command:",
                            choices: Object.keys(commands),
                        },
                    ])
                ).command;

            await commands[command](client);

            isRunning = (await inquirer.prompt([
                {
                    type: "confirm",
                    name: "continue",
                    message: "Do you want to run another command?",
                    default: true
                }
            ])).continue;
        }

    } catch (error) { }
}

run();