// @ts-check
import { test, expect } from '@playwright/test';
import { countryConfig } from '../config/countries.js';
import { validateCountryPrices } from '../helpers/priceValidator.js';
import { formatMismatchMessage } from '../helpers/priceExtractor.js';

/**
 * Price validation tests for all countries
 * Compares prices on the website with prices in the offline Excel/CSV sheet
 * 
 * Make sure the sheet file path is configured in config/sheet.js
 * 
 * Run specific country: npx playwright test -g "price validation - us"
 * Run all countries: npx playwright test priceValidation
 */

// // Get all country codes for parameterized testing

  test('price validation - US', async ({ page }) => {
    const countryCode = 'us';
    const countryInfo = countryConfig[countryCode];

    const results = await validateCountryPrices(page, countryCode, countryInfo);

    expect(
      results.mismatches.length,
      await formatMismatchMessage(countryCode, results.mismatches)
    ).toBe(0);

    console.log(`\n✅ [US] All ${results.testedProducts.length} products passed price validation!`);
  });

  test('price validation - UK', async ({ page }) => {
    const countryCode = 'uk';
    const countryInfo = countryConfig[countryCode];

    const results = await validateCountryPrices(page, countryCode, countryInfo);

    expect(
      results.mismatches.length,
      await formatMismatchMessage(countryCode, results.mismatches)
    ).toBe(0);

    console.log(`\n✅ [US] All ${results.testedProducts.length} products passed price validation!`);
  });

  test('price validation - Fr', async ({ page }) => {
    const countryCode = 'fr';
    const countryInfo = countryConfig[countryCode];

    const results = await validateCountryPrices(page, countryCode, countryInfo);

    expect(
      results.mismatches.length,
      await formatMismatchMessage(countryCode, results.mismatches)
    ).toBe(0);

    console.log(`\n✅ [US] All ${results.testedProducts.length} products passed price validation!`);
  });

  test('price validation - UAE', async ({ page }) => {
    const countryCode = 'ae';
    const countryInfo = countryConfig[countryCode];

    const results = await validateCountryPrices(page, countryCode, countryInfo);

    expect(
      results.mismatches.length,
      await formatMismatchMessage(countryCode, results.mismatches)
    ).toBe(0);

    console.log(`\n✅ [US] All ${results.testedProducts.length} products passed price validation!`);
  });

  test('price validation - Canada', async ({ page }) => {
    const countryCode = 'ca';
    const countryInfo = countryConfig[countryCode];

    const results = await validateCountryPrices(page, countryCode, countryInfo);

    expect(
      results.mismatches.length,
      await formatMismatchMessage(countryCode, results.mismatches)
    ).toBe(0);

    console.log(`\n✅ [US] All ${results.testedProducts.length} products passed price validation!`);
  });

  test('price validation - Saudi Arabia', async ({ page }) => {
    const countryCode = 'sa';
    const countryInfo = countryConfig[countryCode];

    const results = await validateCountryPrices(page, countryCode, countryInfo);

    expect(
      results.mismatches.length,
      await formatMismatchMessage(countryCode, results.mismatches)
    ).toBe(0);

    console.log(`\n✅ [US] All ${results.testedProducts.length} products passed price validation!`);
  });