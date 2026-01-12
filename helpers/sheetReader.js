import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { sheetConfig } from '../config/sheet.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Read data from Excel or CSV file
 * @param {string} filePath - Path to the Excel/CSV file (optional, uses config if not provided)
 * @returns {Promise<Array>} Array of product objects with SKU, name, and price
 */
export async function readSheetData(filePath = null) {
  try {
    const file = filePath || sheetConfig.filePath;
    const absolutePath = path.resolve(__dirname, file);
    
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`Sheet file not found: ${absolutePath}`);
    }

    // Read the file
    const buffer = fs.readFileSync(absolutePath);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    
    // Get the sheet by name
    const sheetName = sheetConfig.sheetName;
    if (!workbook.SheetNames.includes(sheetName)) {
      throw new Error(`Sheet "${sheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`);
    }

    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet);

    if (!rows || rows.length === 0) {
      throw new Error(worksheet + 'No data found in sheet');
    }

    // Find the header row (search through first 10 rows to find where headers are)
    let headerRowIndex = -1;
    let headerRow = null;
    for (let i = 0; i < 10; i++) {
      const row = Object.values(rows[i]);
      const rowValues = row.map(cell => String(cell || '').trim().toLowerCase());
      const skuFound = rowValues.includes(String(sheetConfig.productSKUColumn).toLowerCase());
      const nameFound = rowValues.includes(String(sheetConfig.ProductNameColumn).toLowerCase());
      if (skuFound && nameFound) {
        headerRowIndex = i;
        headerRow = row;
        break;
      }
    }

    if (headerRowIndex === -1 || !headerRow) {
      throw new Error(`Header row not found. Looking for columns: "${sheetConfig.productSKUColumn}" and "${sheetConfig.ProductNameColumn}"`);
    }

    // Find column indices (case-insensitive search)
    const headerRowLower = headerRow.map(cell => String(cell || '').trim().toLowerCase());
    const skuIndex = headerRowLower.indexOf(String(sheetConfig.productSKUColumn).toLowerCase());
    const nameIndex = headerRowLower.indexOf(String(sheetConfig.ProductNameColumn).toLowerCase());
    
    if (skuIndex === -1 || nameIndex === -1) {
      throw new Error(`Required columns not found. Looking for: "${sheetConfig.productSKUColumn}" and "${sheetConfig.ProductNameColumn}"`);
    }

    // Extract products (skip header row and any empty rows before it)
    const products = [];
    for (let i = headerRowIndex + 1; i < rows.length; i++) {
      const row = Object.values(rows[i]);
      if (row[skuIndex] && String(row[skuIndex]).trim()) {
        products.push({
          sku: String(row[skuIndex]).trim(),
          name: String(row[nameIndex] || '').trim(),
          rowIndex: i + 1,
        });
      }
    }

    return products;
  } catch (error) {
    console.error('Error reading sheet data:', error);
    throw error;
  }
}

/**
 * Get price for a specific country from the sheet
 * @param {string} priceColumnName - The name of the price column
 * @param {string} sku - The product SKU
 * @param {string} filePath - Path to the Excel/CSV file (optional, uses config if not provided)
 * @returns {Promise<number|null>} The price or null if not found
 */
export async function getPriceFromSheet(priceColumnName, sku, filePath = null) {
  try {
    const file = filePath || sheetConfig.filePath;
    const absolutePath = path.resolve(__dirname, file);
    
    if (!fs.existsSync(absolutePath)) {
      console.error(`Sheet file not found: ${absolutePath}`);
      return null;
    }

    // Read the file
    const buffer = fs.readFileSync(absolutePath);
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = sheetConfig.sheetName;
    
    if (!workbook.SheetNames.includes(sheetName)) {
      console.error(`Sheet "${sheetName}" not found`);
      return null;
    }

    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    if (!rows || rows.length === 0) {
      return null;
    }

    // Find the header row (search through first 10 rows to find where headers are)
    let headerRowIndex = -1;
    let headerRow = null;
    for (let i = 0; i < 10; i++) {
      const row = Object.values(rows[i]);
      const rowValues = row.map(cell => String(cell || '').trim().toLowerCase());
      const skuFound = rowValues.includes(String(sheetConfig.productSKUColumn).toLowerCase());
      const priceFound = rowValues.includes(String(priceColumnName).trim().toLowerCase());
      
      if (skuFound && priceFound) {
        headerRowIndex = i;
        headerRow = row;
        break;
      }
    }

    if (headerRowIndex === -1 || !headerRow) {
      return null;
    }

    // Find column indices (case-insensitive search)
    const headerRowLower = headerRow.map(cell => String(cell || '').trim().toLowerCase());
    const skuIndex = headerRowLower.indexOf(String(sheetConfig.productSKUColumn).toLowerCase());
    const priceIndex = headerRowLower.findIndex(header => header.includes(String(priceColumnName).trim().toLowerCase()));
    
    if (skuIndex === -1 || priceIndex === -1) {
      return null;
    }

    // Find the row with matching SKU (start from row after header)
    for (let i = headerRowIndex + 1; i < rows.length; i++) {
      const row = Object.values(rows[i]);
      if (String(row[skuIndex] || '').trim() === sku.trim()) {
        const priceValue = row[priceIndex];
        if (priceValue !== undefined && priceValue !== null && priceValue !== '') {
          // Extract numeric value from price string (remove currency symbols, commas, etc.)
          const price = parseFloat(String(priceValue).replace(/[^0-9.-]/g, ''));
          return isNaN(price) ? null : price;
        }
        return null;
      }
    }

    return null;
  } catch (error) {
    console.error('Error getting price from sheet:', error);
    return null;
  }
}

