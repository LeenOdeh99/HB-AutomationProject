# HB Automation - Price Validation Tests

Automated price validation tests for Huda Beauty website across multiple countries.

## Project Structure

```
HB-Automation/
├── config/                 # Configuration files
│   ├── countries.js       # Country configurations (URLs, locales, price columns)
│   └── sheet.js           # Sheet file configuration
├── data/                  # Data files (Excel/CSV)
│   ├── EB Pressed Set Up Sheet.xlsx
│   └── README.md
├── e2e/                   # End-to-end tests
│   └── priceValidation.spec.js  # Price validation tests for all countries
├── helpers/               # Helper functions
│   ├── priceExtractor.js  # Functions to extract prices from website
│   ├── priceValidator.js  # Reusable price validation logic
│   └── sheetReader.js     # Functions to read data from Excel/CSV files
└── playwright.config.js   # Playwright configuration
```

## Features

- ✅ **Multi-country support**: Tests prices for all configured countries
- ✅ **Offline sheet support**: Reads from Excel/CSV files (no Google Sheets API needed)
- ✅ **Automatic test generation**: Creates a test case for each country automatically
- ✅ **Detailed reporting**: Shows matches, mismatches, and skipped products
- ✅ **Flexible configuration**: Easy to add new countries or modify existing ones

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install Playwright browsers:**
   ```bash
   npx playwright install
   ```

3. **Configure the sheet file:**
   - Place your Excel file in the `data/` directory
   - Update `config/sheet.js` with the correct file path and sheet name
   - Ensure the sheet has columns: "SKU ID", "Product Name / Descriptor", and price columns for each country

## Configuration

### Countries Configuration (`config/countries.js`)

Each country has:
- `url`: Base URL for the country site
- `locale`: Locale code (e.g., 'en-us', 'en-gb')
- `priceColumnName`: Column name in the sheet for this country's prices

Example:
```javascript
'us': {
  url: 'https://hudabeauty.com/en-us?preview_theme_id=183236985110',
  locale: 'en-us',
  priceColumnName: 'SRP USD (exclu VAT)'
}
```

### Sheet Configuration (`config/sheet.js`)

Configure the Excel/CSV file:
```javascript
export const sheetConfig = {
    filePath: './data/EB Pressed Set Up Sheet.xlsx',
    sheetName: 'Pricing',
    productSKUColumn: 'SKU ID',
    ProductNameColumn: 'Product Name / Descriptor'
};
```

## Running Tests

### Run all countries:
```bash
npx playwright test priceValidation
```

### Run a specific country:
```bash
npx playwright test -g "price validation - us"
npx playwright test -g "price validation - uk"
```

### Run in headed mode (see browser):
```bash
npx playwright test priceValidation --headed
```

### Run with UI mode:
```bash
npx playwright test --ui
```

### Run specific countries (using grep):
```bash
npx playwright test -g "us|uk|fr"
```

## Test Output

The tests provide detailed output:
- ✅ **Match**: Price matches between sheet and website
- ❌ **Mismatch**: Price difference exceeds tolerance
- ⚠️ **Skipped**: Product skipped due to missing data or navigation issues

Example output:
```
✅ [US] Match for SKU ABC123: 29.99
❌ [US] Mismatch for SKU XYZ789: Sheet=39.99, Website=41.99, Difference=2.00

📊 [US] Test Summary:
   Total products: 50
   Products tested: 48
   Matches: 45
   Mismatches: 3
   Skipped: 2
```

## Adding New Countries

1. Add country configuration to `config/countries.js`:
   ```javascript
   'newcountry': {
     url: 'https://hudabeauty.com/en-newcountry?preview_theme_id=183236985110',
     locale: 'en-newcountry',
     priceColumnName: 'Currency (VAT Included)'
   }
   ```

2. Ensure your sheet has a column matching `priceColumnName`

3. The test will automatically be created for the new country!

## Troubleshooting

### Sheet file not found
- Check that the file path in `config/sheet.js` is correct
- Ensure the file exists in the `data/` directory

### Header row not found
- The code searches the first 10 rows for headers
- Ensure your sheet has columns: "SKU ID" and "Product Name / Descriptor"

### Price column not found
- Verify the `priceColumnName` in country config matches the column name in your sheet exactly
- Column matching is case-insensitive

### Product page not found
- Check that product names in the sheet match the URL format on the website
- URL format: `host/locale/products/productname-sku`

## File Structure Details

### `helpers/priceValidator.js`
Contains the reusable `validateCountryPrices()` function that:
- Reads products from the sheet
- Navigates to each product page
- Compares prices
- Returns detailed results

### `helpers/priceExtractor.js`
Functions for:
- Building product URLs from name and SKU
- Navigating to product pages
- Extracting prices from product pages

### `helpers/sheetReader.js`
Functions for:
- Reading Excel/CSV files
- Finding header rows dynamically
- Extracting product data and prices

## License

ISC








