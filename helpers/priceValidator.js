/**
 * Price validation helper functions
 * Contains reusable logic for validating prices across different countries
 */
import { getPriceFromSheet, readSheetData } from './sheetReader.js';
import { navigateToProduct, getPriceFromProductPage } from './priceExtractor.js';

/**
 * Validate prices for a specific country
 * @param {Object} page - Playwright page object
 * @param {string} countryCode - Country code (e.g., 'us', 'uk')
 * @param {Object} countryInfo - Country configuration object
 * @returns {Promise<Object>} Validation results
 */
export async function validateCountryPrices(page, countryCode, countryInfo) {
  // Navigate to the country site
  await page.goto(countryInfo.url, {waitUntil: 'domcontentloaded'});

  // Read all products from the sheet
  const products = await readSheetData();
  
  if (products.length === 0) {
    throw new Error('No products found in sheet');
  }

  const mismatches = [];
  const testedProducts = [];
  const skippedProducts = [];

  // Test prices for each product
  for (const product of products) {
    try {
      // Get price from sheet
      const sheetPrice = await getPriceFromSheet(
        countryInfo.priceColumnName,
        product.sku
      );

      if (sheetPrice === null) {
        skippedProducts.push({
          sku: product.sku,
          name: product.name,
          reason: `Price not found in sheet column "${countryInfo.priceColumnName}"`,
        });
        console.log(`⚠️  [${countryCode.toUpperCase()}] SKU ${product.sku}: Price not found in sheet`);
        continue;
      }

      // Navigate to product page using product name and SKU
      if (!product.name || !product.name.trim()) {
        skippedProducts.push({
          sku: product.sku,
          name: product.name,
          reason: 'Product name is missing, cannot build URL',
        });
        console.log(`⚠️  [${countryCode.toUpperCase()}] SKU ${product.sku}: Product name is missing`);
        continue;
      }

      const navigated = await navigateToProduct(
        page,
        countryInfo.url,
        countryInfo.locale,
        product.name,
        product.sku
      );
      
      let websitePrice = null;
      if (navigated) {
        websitePrice = await getPriceFromProductPage(page);
      } else {
        skippedProducts.push({
          sku: product.sku,
          name: product.name,
          reason: 'Failed to navigate to product page',
        });
        console.log(`⚠️  [${countryCode.toUpperCase()}] SKU ${product.sku}: Failed to navigate to product page`);
        continue;
      }

      if (websitePrice === null) {
        skippedProducts.push({
          sku: product.sku,
          name: product.name,
          reason: 'Price not found on website',
        });
        console.log(`⚠️  [${countryCode.toUpperCase()}] SKU ${product.sku}: Price not found on website`);
        continue;
      }

      // Compare prices (exact match required)
      const priceDifference = Math.abs(websitePrice - sheetPrice);
      const isMatch = websitePrice === sheetPrice;

      testedProducts.push({
        sku: product.sku,
        name: product.name,
        sheetPrice,
        websitePrice,
        difference: priceDifference,
        match: isMatch,
      });

      if (!isMatch) {
        mismatches.push({
          sku: product.sku,
          name: product.name,
          sheetPrice,
          websitePrice,
          difference: priceDifference,
        });
        console.log(`❌ [${countryCode.toUpperCase()}] Mismatch for SKU ${product.sku}: Sheet=${sheetPrice}, Website=${websitePrice}, Difference=${priceDifference.toFixed(2)}`);
      } else {
        console.log(`✅ [${countryCode.toUpperCase()}] Match for SKU ${product.sku}: ${websitePrice}`);
      }
    } catch (error) {
      console.error(`[${countryCode.toUpperCase()}] Error testing product ${product.sku}:`, error);
      mismatches.push({
        sku: product.sku,
        name: product.name,
        error: error.message,
      });
    }
  }

  // Generate summary
  const summary = {
    country: countryCode.toUpperCase(),
    totalProducts: products.length,
    testedProducts: testedProducts.length,
    matches: testedProducts.filter(p => p.match).length,
    mismatches: mismatches.length,
    skipped: skippedProducts.length,
    testedProducts,
    mismatches,
    skippedProducts,
  };

  // Log summary
  console.log(`\n📊 [${countryCode.toUpperCase()}] Test Summary:`);
  console.log(`   Total products: ${summary.totalProducts}`);
  console.log(`   Products tested: ${summary.testedProducts}`);
  console.log(`   Matches: ${summary.matches}`);
  console.log(`   Mismatches: ${summary.mismatches}`);
  console.log(`   Skipped: ${summary.skipped}`);

  return summary;
}

