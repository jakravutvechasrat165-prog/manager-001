/**
 * Unit Converter Utility
 * Standardizes raw material measurements to "grams (g)" as the database base unit.
 * Supports liquid density conversions and handles safe arithmetic operations.
 */

/**
 * Density lookup table for common kitchen liquids in the project.
 * Densities are defined as grams per milliliter (g/ml).
 * Default is 1.0 (water-equivalent density).
 */
export const INGREDIENT_DENSITIES: Record<string, number> = {
  'น้ำมะนาว': 1.00, // Lime juice is approx same density as water
  'น้ำปลา': 1.15,    // Fish sauce is dense due to high salt content
  'ซอส': 1.20,      // Oyster sauce / general sauces are thick and heavy
  'ซีอิ๊ว': 1.15,    // Soy sauce is dense
  'น้ำมัน': 0.92,     // Cooking oil is less dense than water
  'นม': 1.03,       // Milk
  'กะทิ': 1.01,     // Coconut milk
  'น้ำตาลปี๊บ': 1.25, // Thick syrup / palm sugar paste
  'ไซรัป': 1.30,     // Heavy syrup
  'น้ำเชื่อม': 1.30
};

/**
 * Gets the density factor for an ingredient based on its name or SKU.
 * Defaults to 1.0 (water equivalent) if not specified.
 */
export function getDensityForIngredient(name: string): number {
  if (!name) return 1.0;
  const normalized = name.trim();
  for (const [key, densityValue] of Object.entries(INGREDIENT_DENSITIES)) {
    if (normalized.includes(key)) {
      return densityValue;
    }
  }
  return 1.0; // Default liquid density
}

/**
 * Checks if a unit belongs to liquid volume measurements
 */
export function isLiquidUnit(unit: string): boolean {
  if (!unit) return false;
  const u = unit.trim().toLowerCase();
  return ['ml', 'milliliter', 'milliliters', 'มล', 'มล.', 'มิลลิลิตร', 'l', 'liter', 'liters', 'ลิตร', 'ล', 'ล.', 'แกลลอน', 'gallon', 'gallons'].includes(u);
}

/**
 * Converts any arbitrary unit quantity to standard "grams (g)".
 * Supports solid weight (kg, g, mg) and liquid volume (L, ml, gallons, cups, bottles) using ingredient density.
 * 
 * @param value The raw quantity/value
 * @param unit The unit string
 * @param itemName Optional item name to resolve fluid densities
 */
export function toGrams(value: number, unit: string, itemName?: string): number {
  if (value === undefined || value === null || isNaN(value)) return 0;
  if (!unit) return value;
  
  const u = unit.trim().toLowerCase();
  const density = itemName ? getDensityForIngredient(itemName) : 1.0;

  // Solid Weight Units
  if (['g', 'gram', 'grams', 'กรัม', 'ก.'].includes(u)) {
    return value;
  }
  if (['kg', 'kilogram', 'kilograms', 'กก', 'กก.', 'กิโลกรัม', 'กิโล'].includes(u)) {
    return value * 1000;
  }
  if (['mg', 'milligram', 'milligrams', 'มิลลิกรัม', 'มก', 'มก.'].includes(u)) {
    return value / 1000;
  }

  // Volume / Liquid Units (converted via density: grams = ml * density)
  if (['ml', 'milliliter', 'milliliters', 'มล', 'มล.', 'มิลลิลิตร'].includes(u)) {
    return value * density;
  }
  if (['l', 'liter', 'liters', 'ลิตร', 'ล', 'ล.'].includes(u)) {
    return value * 1000 * density;
  }
  if (['gallon', 'gallons', 'แกลลอน', 'กล', 'กล.'].includes(u)) {
    return value * 4000 * density; // Using 4000 to match current migration baseline
  }
  if (['bottle', 'bottles', 'ขวด', 'ขวด.'].includes(u)) {
    return value * 700 * density;  // Standard liquid bottle baseline is 700ml/g
  }
  if (['cup', 'cups', 'ถ้วยตวง', 'ถ้วย'].includes(u)) {
    return value * 240 * density;  // 1 cup = 240ml
  }
  if (['tbsp', 'tablespoon', 'tablespoons', 'ช้อนโต๊ะ', 'ชต', 'ชต.'].includes(u)) {
    return value * 15 * density;   // 1 tbsp = 15ml
  }
  if (['tsp', 'teaspoon', 'teaspoons', 'ช้อนชา', 'ชช', 'ชช.'].includes(u)) {
    return value * 5 * density;     // 1 tsp = 5ml
  }

  // Default fallback if unknown
  return value;
}

/**
 * Converts a standard "grams (g)" quantity back to a target display unit.
 * Useful for editing or calculating custom package yields.
 * 
 * @param grams Quantity in grams
 * @param targetUnit Target display unit (e.g. 'kg', 'L', 'ml')
 * @param itemName Optional item name to resolve fluid densities
 */
export function fromGrams(grams: number, targetUnit: string, itemName?: string): number {
  if (grams === undefined || grams === null || isNaN(grams)) return 0;
  if (!targetUnit) return grams;
  
  const u = targetUnit.trim().toLowerCase();
  const density = itemName ? getDensityForIngredient(itemName) : 1.0;

  // Solid Weight Units
  if (['g', 'gram', 'grams', 'กรัม', 'ก.'].includes(u)) {
    return grams;
  }
  if (['kg', 'kilogram', 'kilograms', 'กก', 'กก.', 'กิโลกรัม', 'กิโล'].includes(u)) {
    return grams / 1000;
  }
  if (['mg', 'milligram', 'milligrams', 'มิลลิกรัม', 'มก', 'มก.'].includes(u)) {
    return grams * 1000;
  }

  // Volume / Liquid Units (converted via density: ml = grams / density)
  if (['ml', 'milliliter', 'milliliters', 'มล', 'มล.', 'มิลลิลิตร'].includes(u)) {
    return grams / density;
  }
  if (['l', 'liter', 'liters', 'ลิตร', 'ล', 'ล.'].includes(u)) {
    return grams / (1000 * density);
  }
  if (['gallon', 'gallons', 'แกลลอน', 'กล', 'กล.'].includes(u)) {
    return grams / (4000 * density);
  }
  if (['bottle', 'bottles', 'ขวด', 'ขวด.'].includes(u)) {
    return grams / (700 * density);
  }
  if (['cup', 'cups', 'ถ้วยตวง', 'ถ้วย'].includes(u)) {
    return grams / (240 * density);
  }
  if (['tbsp', 'tablespoon', 'tablespoons', 'ช้อนโต๊ะ', 'ชต', 'ชต.'].includes(u)) {
    return grams / (15 * density);
  }
  if (['tsp', 'teaspoon', 'teaspoons', 'ช้อนชา', 'ชช', 'ชช.'].includes(u)) {
    return grams / (5 * density);
  }

  return grams;
}

/**
 * Intelligently formats a raw "grams" value into a beautiful, human-readable display string.
 * Automatically chooses 'kg' for large weights, or 'L' / 'ml' for liquids.
 * 
 * @param grams Weight in grams
 * @param isLiquid Force liquid styling
 * @param itemName Optional ingredient name to auto-detect liquid and density
 */
export function formatGramsForDisplay(grams: number, isLiquid?: boolean, itemName?: string): string {
  if (grams === undefined || grams === null || isNaN(grams)) return '0 กรัม';
  
  const name = itemName || '';
  const resolvedDensity = getDensityForIngredient(name);
  
  // Decide if this is a liquid: explicit flag, custom density, or keywords
  const resolvedIsLiquid = isLiquid || 
    resolvedDensity !== 1.0 || 
    isLiquidUnit(name) ||
    name.includes('น้ำ') || 
    name.includes('ซอส') || 
    name.includes('ซีอิ๊ว') || 
    name.includes('กะทิ') || 
    name.includes('นม') || 
    name.includes('น้ำมัน');

  if (resolvedIsLiquid) {
    const ml = grams / resolvedDensity;
    if (ml >= 1000) {
      const liters = ml / 1000;
      return `${liters.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ลิตร (L)`;
    }
    return `${Math.round(ml).toLocaleString()} มิลลิลิตร (ml)`;
  } else {
    if (grams >= 1000) {
      const kg = grams / 1000;
      return `${kg.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} กิโลกรัม (kg)`;
    }
    return `${Math.round(grams).toLocaleString()} กรัม (g)`;
  }
}

/**
 * Core mathematical helpers for operating on raw gram values.
 * Prevents floating point inaccuracies (e.g. 0.1 + 0.2 = 0.30000000000000004).
 */
export const gramCalc = {
  /**
   * Safe addition of two quantities in grams
   */
  add: (a: number, b: number): number => {
    return Math.round((a + b) * 10000) / 10000;
  },

  /**
   * Safe subtraction of two quantities in grams (minimum 0)
   */
  subtract: (a: number, b: number): number => {
    return Math.max(0, Math.round((a - b) * 10000) / 10000);
  },

  /**
   * Safe multiplication of a gram quantity by a multiplier factor
   */
  multiply: (a: number, factor: number): number => {
    return Math.round((a * factor) * 10000) / 10000;
  },

  /**
   * Safe division of a gram quantity by a divisor
   */
  divide: (a: number, divisor: number): number => {
    if (divisor === 0) return 0;
    return Math.round((a / divisor) * 10000) / 10000;
  },

  /**
   * Computes the purchase cost for a requested recipe amount of grams,
   * based on the supplier price and supplied unit metrics.
   * 
   * @param gramsNeeded Amount of ingredient needed in grams
   * @param pricePerSupplierUnit Cost of the supplier pack (e.g. 150 THB)
   * @param supplierUnitQty Supplier pack size (e.g. 1.5)
   * @param supplierUnitName Supplier pack unit (e.g. 'kg' or 'ขวด')
   * @param itemName Name of the ingredient to resolve density
   */
  calculateCost: (
    gramsNeeded: number,
    pricePerSupplierUnit: number,
    supplierUnitQty: number,
    supplierUnitName: string,
    itemName?: string
  ): number => {
    // 1. Convert supplier package size to grams
    const supplierPkgGrams = toGrams(supplierUnitQty, supplierUnitName, itemName);
    if (supplierPkgGrams <= 0) return 0;

    // 2. Compute cost per single gram
    const pricePerGram = pricePerSupplierUnit / supplierPkgGrams;

    // 3. Compute final portion cost
    return Math.round((gramsNeeded * pricePerGram) * 100) / 100;
  }
};
