import { createObjectCsvWriter } from "csv-writer";
import fs = require('fs');
import path = require("path");

import { type AdminApiClient } from "@shopify/admin-api-client";


/**
 * Exports the top 50 customers with 'task1' and 'level:3' tags to a CSV file
 * Customers are sorted by amount spent in descending order
 */
export async function top50SpenderWithTagTask1AndLevel3ToCsv(client: AdminApiClient) {
    const dir = "reports";
    const filename = "50TopSpenderWithTagTask1AndLevel3.csv";
    const response = await client.request(TOP_50_SPENDER_WITH_TAG_TASK1_AND_LEVEL3_QUERY);

    if (response.errors) {
        console.error(
            'Error fetching top 50 spenders:',
            response.errors
        );
        return;
    }

    if (response.data) {
        fs.mkdirSync(dir, { recursive: true });

        const csvWriter = createObjectCsvWriter({
            path: path.join(dir, filename),
            header: [
                { id: 'customerID', title: 'CUSTOMER ID' },
                { id: 'amountSpent', title: 'AMOUNT SPENT' }
            ]
        });

        csvWriter.writeRecords(response.data.customerSegmentMembers.edges.map((edge: any) => ({
            customerID: edge.node.id,
            amountSpent: edge.node.amountSpent.amount
        })))
            .then(() => console.log('The CSV file was written successfully'))
            .catch(error => console.error('Error writing CSV file:', error));
    }
}

const TOP_50_SPENDER_WITH_TAG_TASK1_AND_LEVEL3_QUERY = `
        #graphql
        query top50SpenderWithTagTask1AndLevel3 {
            customerSegmentMembers(
                first: 50, 
                query: "customer_tags CONTAINS 'task1' AND customer_tags CONTAINS 'level:3'"
                sortKey: "amount_spent"
                reverse: true
            ) {
                edges {
                    node {
                        id
                        amountSpent {
                            amount
                        }
                    }
                }
            }
        }
    ` as const;