/**
 * Extract product price from the website
 * @param {Object} page - Playwright page object
//  * @param {string} sku - Product SKU to search for
//  * @returns {Promise<number|null>} The price or null if not found
//  */
// export async function extractPriceFromWebsite(page, sku) {
//   try {
//     // Search for the product by SKU
//     // Adjust selectors based on actual website structure
//     const searchInput = page.locator('input[type="search"], input[name="search"], input[placeholder*="search" i]');
//     if (await searchInput.count() > 0) {
//       await searchInput.fill(sku);
//       await searchInput.press('Enter');
//       await page.waitForTimeout(2000); // Wait for search results
//     }

//     // Try multiple common price selectors
//     const priceSelectors = [
//       '.price',
//       '[class*="price"]',
//       '[data-price]',
//       '.product-price',
//       '.price-current',
//       '.price__current',
//       '[itemprop="price"]',
//       '.money',
//     ];

//     for (const selector of priceSelectors) {
//       const priceElement = page.locator(selector).first();
//       if (await priceElement.count() > 0) {
//         const priceText = await priceElement.textContent();
//         if (priceText) {
//           // Extract numeric value from price string
//           const price = parseFloat(priceText.replace(/[^0-9.-]/g, ''));
//           if (!isNaN(price)) {
//             return price;
//           }
//         }
//       }
//     }

//     // Alternative: Look for price in product card or detail page
//     const productCard = page.locator(`[data-sku="${sku}"], [data-product-sku="${sku}"]`).first();
//     if (await productCard.count() > 0) {
//       const priceElement = productCard.locator('.price, [class*="price"]').first();
//       if (await priceElement.count() > 0) {
//         const priceText = await priceElement.textContent();
//         if (priceText) {
//           const price = parseFloat(priceText.replace(/[^0-9.-]/g, ''));
//           if (!isNaN(price)) {
//             return price;
//           }
//         }
//       }
//     }

//     return null;
//   } catch (error) {
//     console.error(`Error extracting price for SKU ${sku}:`, error);
//     return null;
//   }
// }

/**
 * Build product URL from base URL, locale, product name, and SKU
 * Format: host/locale/products/(productname with spaces replaced by -) + SKU
 * @param {string} baseUrl - Base URL (e.g., 'https://hudabeauty.com/en-us?preview_theme_id=183236985110')
 * @param {string} locale - Locale (e.g., 'en-us')
 * @param {string} productName - Product name
 * @param {string} sku - Product SKU
 * @returns {string} Full product URL
 */
export function buildProductUrl(baseUrl, locale, productName, sku) {
  // Extract host from base URL
  const urlObj = new URL(baseUrl);
  const host = urlObj.origin;
  
  // Convert product name to URL-friendly format (lowercase, replace spaces with hyphens, remove special chars)
  const urlFriendlyName = productName
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')  // Replace spaces with hyphens
    .replace(/[^a-z0-9-]/g, '')  // Remove special characters except hyphens
    .replace(/-+/g, '-')  // Replace multiple hyphens with single hyphen
    .replace(/^-|-$/g, '');  // Remove leading/trailing hyphens
  
  // Build the product URL: host/locale/products/productname-sku
  const productUrl = `${host}/${locale}/products/${urlFriendlyName}-${sku}`;
  return productUrl;
}

/**
 * Navigate to product page using product name and SKU
 * @param {Object} page - Playwright page object
 * @param {string} baseUrl - Base URL from country config
 * @param {string} locale - Locale from country config
 * @param {string} productName - Product name
 * @param {string} sku - Product SKU
 * @returns {Promise<boolean>} True if navigation successful
 */
export async function navigateToProduct(page, baseUrl, locale, productName, sku) {
  try {
    const productUrl = buildProductUrl(baseUrl, locale, productName, sku);
    console.log(`Navigating to: ${productUrl}`);
    
    await page.goto(productUrl);
    
    // Check if we're on a product page (wait a bit for page to load)
    //await page.waitForTimeout(1000);
    //await page.waitForSelector('h5.price-item.price-item--regular.product-price');
    await page.locator('h5.price-item.price-item--regular.product-price').waitFor({ state: 'visible' });
    
    // Check if page loaded successfully (not 404)
    const currentUrl = page.url();
    if (currentUrl.includes('404') || currentUrl.includes('not-found')) {
      console.error(`Product page not found: ${productUrl}`);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error(`Error navigating to product ${sku} (${productName}):`, error.message);
    return false;
  }
}

/**
 * Get price from product detail page
 * @param {Object} page - Playwright page object
 * @returns {Promise<number|null>} The price or null if not found
 */
export async function getPriceFromProductPage(page) {
  try {
    const priceSelectors = [
      'h5.price-item.price-item--regular.product-price'
    ];

    for (const selector of priceSelectors) {
      const priceElement = await page.locator(selector).first();
      if (await priceElement.count() > 0) {
        const priceText = await priceElement.textContent();
        console.log(priceText.replace(',', '.'));
        console.log(priceText.replace(/[^0-9.-]/g, ''));
        if (priceText) {
          if(priceText.includes(' ')){
            priceText = priceText.split(' ').slice(1).join(' ');
          }
          const price = parseFloat(priceText.replace(',', '.').replace(/[^0-9.-]/g, ''));
          if (!isNaN(price)) {
            return price;
          }
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error getting price from product page:', error);
    return null;
  }
}


export function formatMismatchMessage(countryCode, mismatches) {
    return `Found ${mismatches.length} price mismatch(es) in ${countryCode}:\n` +
      mismatches
        .map(m => {
          if (m.error) {
            return `SKU ${m.sku} (${m.name}): Error - ${m.error}`;
          }
          return `SKU ${m.sku} (${m.name}): Sheet=${m.sheetPrice}, Website=${m.websitePrice}, Diff=${m.difference?.toFixed(2) || 'N/A'}`;
        })
        .join('\n');
}
