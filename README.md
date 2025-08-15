# Shopify Admin CLI Tool

A TypeScript-based command-line interface for managing Shopify store operations, including inventory management, order processing, customer analytics, and administrative tasks.

## Features

This CLI tool provides the following commands:

### 🛍️ Order Management
- **Cheat Order** - Add line items to existing orders
- **Empty SKU Related Orders** - Handle orders with empty SKU products
- **Log Unfulfilled Orders** - Display unfulfilled orders in your store

### 📦 Inventory Management
- **Cheat Product Inventory** - Manipulate product inventory levels across locations

### 👥 Customer Analytics
- **Top 50 Spenders with Tag** - Export top 50 customers with specific tags (`task1` and `level:3`) to CSV

### ⚙️ Administrative
- **Log Fulfillment Services** - Display configured fulfillment services
- **Log Current Access Scope** - Show current API access permissions
- **Log Variant** - Display product variant information

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- A Shopify store with Admin API access
- Admin API access token with appropriate permissions

## Installation

1. Clone this repository:
```bash
git clone <repository-url>
cd sultans-interview
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (optional):
Create a `.env` file in the root directory:
```env
DEFAULT_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
DEFAULT_SHOPIFY_STORE_ADMIN_API_TOKEN=your-admin-api-token
SHOPIFY_STORE_ADMIN_API_VERSION=your-api-version
```

## Usage

### Running the CLI

Start the interactive CLI:
```bash
npm start
```

The application will:
1. Compile TypeScript to JavaScript
2. Launch an interactive menu
3. Prompt for store credentials (if not set in environment)
4. Allow you to select and execute commands

### Command Descriptions

#### Cheat Product Inventory
- Creates a new fulfillment service location
- Activates inventory for a product at the new location
- Deactivates inventory at the original location

#### Top 50 Spenders Export
- Queries customers with tags `task1` AND `level:3`
- Sorts by amount spent (highest first)
- Exports results to CSV file in the `reports/` directory

#### Empty Sku Related Orders
- Fetch all order containing a given sku
- Set all lineItems of all orders to 0 quantity

## Project Structure

```
src/
├── index.ts                 # Main CLI entry point
├── commands/               # Command implementations
│   ├── index.ts           # Command exports
│   ├── addLineItemToOrder.ts
│   ├── cheatProductInventory.ts
│   ├── emptySkuRelatedOrders.ts
│   ├── logCurrentAppAccessScope.ts
│   ├── logFulfillmentServices.ts
│   ├── logUnfulfillOrders.ts
│   ├── logVariant.ts
│   └── top50SpenderWithTagTask1AndLevel3ToCsv.ts
├── types/                 # TypeScript type definitions
│   ├── admin.generated.d.ts
│   ├── admin.types.d.ts
│   └── admin-2025-01.schema.json
└── utils/                 # Utility functions
    ├── createShopifyAdminApiClient.ts
    ├── generateRandomString.ts
    ├── log.ts
    └── promptForStoreCredentials.ts
```

## API Permissions Required

Your Shopify Admin API access token needs the following permissions:

- `read_products` - For product and variant queries
- `write_products` - For inventory modifications
- `read_customers` - For customer analytics
- `read_fulfillments` - For fulfillment service operations
- `write_fulfillments` - For creating fulfillment services
- `read_inventory` - For inventory level queries
- `write_inventory` - For inventory modifications
- `read_all_orders` - For order operations
- `write_order_edits` - For order operations
- `read_order_edits` - For order operations
- `read_orders` - For order operations

### GraphQL Code Generation
Generate TypeScript types from GraphQL schema:
```bash
npm run graphql-codegen
```

## Dependencies

### Core Dependencies
- `@shopify/admin-api-client` - Shopify Admin API client
- `@shopify/api-codegen-preset` - GraphQL code generation
- `inquirer` - Interactive CLI prompts
- `csv-writer` - CSV file generation
- `dotenv` - Environment variable management

### Development Dependencies
- `typescript` - TypeScript compiler
- `dotenv-cli` - Environment variable CLI support

## Security Considerations

- Never commit your `.env` file or API tokens to version control
- Use environment variables for sensitive credentials
- Ensure your API token has only the minimum required permissions
- Consider using Shopify's private apps for better security

## License

ISC License - see package.json for details.
