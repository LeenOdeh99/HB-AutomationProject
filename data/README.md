# Data Directory

Place your Excel or CSV pricing file in this directory.

## File Format

The file should contain:
- A sheet/tab named "Pricing" (configurable via `sheetName` in `config/sheet.js`)
- Columns:
  - **SKU ID**: Product SKU identifier
  - **Product Name / Descriptor**: Product name used to build URLs
  - Price columns for each country (e.g., "SRP USD (exclu VAT)", "GBP (VAT Included)", etc.)

## Supported Formats

- Excel files (`.xlsx`, `.xls`)
- CSV files (`.csv`)

## Configuration

Update the file path in `config/sheet.js` if your file is in a different location or has a different name.

Example:
```javascript
export const sheetConfig = {
    filePath: './data/pricing.xlsx', // Update this path
    sheetName: 'Pricing',
    productSKUColumn: 'SKU ID',
    ProductNameColumn: 'Product Name / Descriptor'
};
```

