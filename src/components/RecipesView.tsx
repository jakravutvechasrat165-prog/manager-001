import React, { useState, useMemo, useEffect } from 'react';
import { useAppState } from './AppStateContext';
import { Recipe, RecipeIngredient } from '../types';
import { 
  Trash2, 
  BookOpen, 
  DollarSign, 
  ShoppingCart, 
  Plus, 
  Check, 
  Edit2,
  X,
  Sparkles,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  Search,
  RotateCcw,
  Calculator
} from 'lucide-react';

const getRecipeIcon = (name: string, category: string) => {
  const lowerName = name.toLowerCase();
  const lowerCat = category.toLowerCase();
  
  if (lowerCat.includes('เครื่องดื่ม') || lowerName.includes('น้ำ') || lowerName.includes('ชา') || lowerName.includes('กาแฟ') || lowerName.includes('นม')) {
    return '🥤';
  }
  if (lowerCat.includes('ของหวาน') || lowerCat.includes('เบเกอรี่') || lowerName.includes('เค้ก') || lowerName.includes('หวาน') || lowerName.includes('ขนม')) {
    return '🍰';
  }
  if (lowerName.includes('ย่าง') || lowerName.includes('ปิ้ง') || lowerName.includes('ไก่')) {
    return '🍗';
  }
  if (lowerName.includes('สลัด') || lowerName.includes('ผัก') || lowerCat.includes('สลัด')) {
    return '🥗';
  }
  if (lowerName.includes('เส้น') || lowerName.includes('บะหมี่') || lowerName.includes('ก๋วยเตี๋ยว') || lowerName.includes('ราเมน')) {
    return '🍜';
  }
  if (lowerName.includes('ทอด') || lowerName.includes('กรอบ')) {
    return '🍟';
  }
  if (lowerName.includes('ต้ม') || lowerName.includes('ซุป') || lowerName.includes('แกง')) {
    return '🍲';
  }
  if (lowerName.includes('ข้าว') || lowerName.includes('ผัด')) {
    return '🍛';
  }
  if (lowerName.includes('สเต็ก') || lowerName.includes('เนื้อ')) {
    return '🥩';
  }
  if (lowerName.includes('เบอร์เกอร์') || lowerName.includes('ปัง')) {
    return '🍔';
  }
  if (lowerName.includes('ปลา') || lowerName.includes('ซีฟู้ด') || lowerName.includes('ทะเล') || lowerName.includes('กุ้ง') || lowerName.includes('หมึก')) {
    return '🍣';
  }
  
  return '🍽️';
};

const getCategoryColor = (category: string) => {
  const lowerCat = category.toLowerCase();
  if (lowerCat.includes('เครื่องดื่ม')) return 'from-cyan-500/20 to-blue-600/10 border-cyan-500/30 text-cyan-400';
  if (lowerCat.includes('ของหวาน') || lowerCat.includes('เบเกอรี่')) return 'from-pink-500/20 to-purple-600/10 border-pink-500/30 text-pink-400';
  if (lowerCat.includes('หลัก') || lowerCat.includes('จานหลัก')) return 'from-amber-500/20 to-orange-600/10 border-amber-500/30 text-amber-400';
  if (lowerCat.includes('สลัด') || lowerCat.includes('ผัก')) return 'from-emerald-500/20 to-green-600/10 border-emerald-500/30 text-emerald-400';
  return 'from-slate-500/20 to-slate-700/10 border-slate-500/30 text-slate-300';
};

const formatRecipeId = (id: string) => {
  if (!id) return '';
  if (id.length > 8) {
    return `${id.slice(0, 3)}...${id.slice(-4)}`;
  }
  return id;
};

export const RecipesView: React.FC = () => {
  const { 
    recipes, 
    suppliers, 
    addToCart, 
    setActiveTab,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    showConfirm,
    showAlert,
    foodCategories,
    addFoodCategory,
    updateFoodCategory,
    deleteFoodCategory
  } = useAppState();

  // Helper: Find ingredient price & supplier from catalogs
  const getIngredientPriceAndSupplier = (sku: string) => {
    let bestPrice = 0;
    let supplierName = '';
    let unit = 'หน่วย';
    let supplierQty = 1000; // Default package size in grams

    suppliers.forEach(s => {
      const match = s.items.find(item => item.sku.toLowerCase() === sku.toLowerCase());
      if (match) {
        bestPrice = match.price;
        supplierName = s.name;
        unit = match.unit;
        if (match.quantity && match.quantity > 0) {
          supplierQty = match.quantity;
        }
      }
    });

    return { price: bestPrice, supplierName, unit, supplierQty };
  };

  // Helper: Unit conversion
  const getUnitConversion = (recipeUnit: string, supplierUnit: string) => {
    const rUnit = (recipeUnit || '').trim().toLowerCase();
    const sUnit = (supplierUnit || '').trim().toLowerCase();

    if (!rUnit || !sUnit || rUnit === sUnit) {
      return { factor: 1, note: '' };
    }

    // Grams conversions
    const isGrams = rUnit === 'กรัม' || rUnit === 'g' || rUnit === 'g.' || rUnit === 'gram' || rUnit === 'grams' || rUnit === 'กรัม.';
    
    if (isGrams) {
      const isKg = sUnit === 'กก' || sUnit === 'กก.' || sUnit === 'กิโลกรัม' || sUnit === 'กิโล' || sUnit === 'kg' || sUnit === 'kg.' || sUnit === 'kilogram' || sUnit === 'kilograms';
      if (isKg) {
        return { factor: 0.001, note: 'แปลง กรัม -> กก. (หาร 1,000)' };
      }
      
      const isGallon = sUnit === 'แกลลอน' || sUnit === 'กล.' || sUnit === 'gallon' || sUnit === 'gallons';
      if (isGallon) {
        return { factor: 0.00025, note: 'แปลง กรัม -> แกลลอน (หาร 4,000)' };
      }

      const isBottle = sUnit === 'ขวด' || sUnit === 'ขวด.' || sUnit === 'bottle' || sUnit === 'bottles';
      if (isBottle) {
        return { factor: 0.00143, note: 'แปลง กรัม -> ขวด (หาร 700)' };
      }

      const isPiece = sUnit === 'ผล' || sUnit === 'ลูก' || sUnit === 'ชิ้น' || sUnit === 'piece' || sUnit === 'pieces';
      if (isPiece) {
        return { factor: 0.02, note: 'แปลง กรัม -> ผล/ชิ้น (หาร 50)' };
      }

      const isLiter = sUnit === 'ลิตร' || sUnit === 'ล.' || sUnit === 'l' || sUnit === 'l.' || sUnit === 'liter' || sUnit === 'liters';
      if (isLiter) {
        return { factor: 0.001, note: 'แปลง กรัม -> ลิตร (หาร 1,000)' };
      }
    }

    // Milliliters to Liters conversions
    const isMl = rUnit === 'มล' || rUnit === 'มล.' || rUnit === 'ml' || rUnit === 'ml.' || rUnit === 'milliliter' || rUnit === 'milliliters' || rUnit === 'มิลลิลิตร' || rUnit === 'มิลลิลิตร.';
    const isLiter = sUnit === 'ลิตร' || sUnit === 'ล.' || sUnit === 'l' || sUnit === 'l.' || sUnit === 'liter' || sUnit === 'liters';

    if (isMl && isLiter) {
      return { factor: 0.001, note: 'แปลง มล. -> ลิตร (หาร 1000)' };
    }

    // CC to Liters
    const isCc = rUnit === 'ซีซี' || rUnit === 'cc' || rUnit === 'cc.';
    if (isCc && isLiter) {
      return { factor: 0.001, note: 'แปลง CC -> ลิตร (หาร 1000)' };
    }

    return { factor: 1, note: '' };
  };

  const [activeRecipeId, setActiveRecipeId] = useState<string | null>(recipes[0]?.id || null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');

  // Category Manager UI State
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [newCatNameTh, setNewCatNameTh] = useState('');
  const [newCatNameEn, setNewCatNameEn] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatNameTh, setEditingCatNameTh] = useState('');
  const [editingCatNameEn, setEditingCatNameEn] = useState('');

  // Compute unique categories dynamically from the foodCategories list and recipes list
  const uniqueCategories = useMemo(() => {
    const cats = new Set<string>();
    
    // Add all defined categories first
    foodCategories.forEach(c => {
      if (c.nameTh && c.nameTh.trim()) {
        cats.add(c.nameTh.trim());
      }
    });

    // Add any categories from existing recipes just in case they are different
    recipes.forEach(r => {
      if (r.category && r.category.trim()) {
        cats.add(r.category.trim());
      }
    });
    
    return ['ทั้งหมด', ...Array.from(cats)];
  }, [recipes, foodCategories]);

  // Compute filtered recipes based on searchQuery and selectedCategory
  const filteredRecipes = useMemo(() => {
    return recipes.filter(r => {
      // 1. Category Filter
      if (selectedCategory !== 'ทั้งหมด' && r.category.trim() !== selectedCategory) {
        return false;
      }
      
      // 2. Search Query (matches name or ID)
      const query = searchQuery.trim().toLowerCase();
      if (!query) return true;
      
      return (
        r.name.toLowerCase().includes(query) ||
        r.id.toLowerCase().includes(query)
      );
    });
  }, [recipes, searchQuery, selectedCategory]);

  const handleRefreshCosts = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showAlert(
        'อัปเดตและคำนวณต้นทุนวัตถุดิบทั้งหมดด้วยราคาซื้อ-ขายจริงล่าสุดจากคู่ค้าปัจจุบันสำเร็จเรียบร้อย!',
        'REFRESH SUCCESS // รีเฟรชข้อมูลสำเร็จ'
      );
    }, 800);
  };

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [recipeName, setRecipeName] = useState('');
  const [customRecipeId, setCustomRecipeId] = useState('');
  const [portions, setPortions] = useState<number>(10);
  const [category, setCategory] = useState(() => foodCategories[0]?.nameTh || 'จานหลัก');
  const [ingFormList, setIngFormList] = useState<Array<Omit<RecipeIngredient, 'quantity'> & { quantity: string | number }>>([]);

  // Selected Recipe
  const activeRecipe = recipes.find(r => r.id === activeRecipeId) || recipes[0];

  // --- B2B Yield & Servings Calculator State ---
  const [calcYield, setCalcYield] = useState<number>(10);
  const [simulatedPrices, setSimulatedPrices] = useState<Record<string, number>>({});
  const [simulatedQuantities, setSimulatedQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (activeRecipe) {
      setCalcYield(activeRecipe.portions || 10);
      setSimulatedPrices({});
      setSimulatedQuantities({});
    }
  }, [activeRecipe?.id]);

  const simulatedCostAnalysis = useMemo(() => {
    if (!activeRecipe) return { items: [], totalCost: 0, costPerPortion: 0 };

    const standardPortions = activeRecipe.portions || 10;
    const yieldFactor = calcYield > 0 ? (calcYield / standardPortions) : 1;

    let totalCost = 0;
    const items = activeRecipe.ingredients.map(ing => {
      // Get base supplier price
      const baseInfo = getIngredientPriceAndSupplier(ing.sku);
      
      // Check if price is overridden
      const price = simulatedPrices[ing.sku] !== undefined ? simulatedPrices[ing.sku] : baseInfo.price;
      
      // Check if quantity is overridden
      const baseQty = simulatedQuantities[ing.sku] !== undefined ? simulatedQuantities[ing.sku] : ing.quantity;
      
      // Scaled quantity based on target yield
      const scaledQty = baseQty * yieldFactor;

      const conversion = getUnitConversion(ing.unit, baseInfo.unit);
      const convertedQty = scaledQty * conversion.factor;
      
      const isGrams = (ing.unit || '').trim().toLowerCase() === 'กรัม' || (ing.unit || '').trim().toLowerCase() === 'g' || (ing.unit || '').trim().toLowerCase() === 'g.' || (ing.unit || '').trim().toLowerCase() === 'gram' || (ing.unit || '').trim().toLowerCase() === 'grams' || (ing.unit || '').trim().toLowerCase() === 'กรัม.';
      const divisor = isGrams ? baseInfo.supplierQty : 1;
      const ingCost = (convertedQty * price) / divisor;
      
      totalCost += ingCost;

      return {
        ...ing,
        baseQty,
        scaledQty,
        price,
        supplierName: baseInfo.supplierName,
        supplierUnit: baseInfo.unit,
        cost: ingCost,
        isOverriddenPrice: simulatedPrices[ing.sku] !== undefined,
        isOverriddenQty: simulatedQuantities[ing.sku] !== undefined,
      };
    });

    return {
      items,
      totalCost,
      costPerPortion: calcYield > 0 ? totalCost / calcYield : 0
    };
  }, [activeRecipe, calcYield, simulatedPrices, simulatedQuantities, suppliers]);

  // Logic to check if customRecipeId is already in use by another recipe
  const isIdDuplicate = useMemo(() => {
    if (!customRecipeId.trim()) return false;
    if (formMode === 'add') {
      return recipes.some(r => r.id.toLowerCase() === customRecipeId.trim().toLowerCase());
    } else {
      const currentId = activeRecipe?.id;
      return recipes.some(r => r.id.toLowerCase() === customRecipeId.trim().toLowerCase() && r.id !== currentId);
    }
  }, [customRecipeId, formMode, recipes, activeRecipe]);

  // Synchronize URL query parameters with activeRecipeId / opened state on mount/update
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryRecipeId = params.get('recipeId');
    if (queryRecipeId) {
      const matched = recipes.find(r => r.id.toLowerCase() === queryRecipeId.toLowerCase());
      if (matched) {
        setActiveRecipeId(matched.id);
        const editModeQuery = params.get('edit') === 'true';
        if (editModeQuery && !isFormOpen) {
          setTimeout(() => {
            setRecipeName(matched.name);
            setPortions(matched.portions);
            setCategory(matched.category);
            setCustomRecipeId(matched.id);
            setIngFormList(matched.ingredients.map(ing => ({ ...ing, quantity: ing.quantity.toString() })));
            setFormMode('edit');
            setIsFormOpen(true);
          }, 50);
        }
      }
    }
  }, [recipes]);

  const handleSelectRecipeAndSetQuery = (recipeId: string, openEdit: boolean = false) => {
    setActiveRecipeId(recipeId);
    
    // Update URL query parameters
    const url = new URL(window.location.href);
    url.searchParams.set('recipeId', recipeId);
    if (openEdit) {
      url.searchParams.set('edit', 'true');
    } else {
      url.searchParams.delete('edit');
    }
    window.history.pushState({}, '', url.toString());
  };

  // Memoized: Calculate costs for all ingredients of active recipe
  const activeRecipeCostAnalysis = useMemo(() => {
    if (!activeRecipe) return { items: [], totalCost: 0, costPerPortion: 0 };

    let totalCost = 0;
    const items = activeRecipe.ingredients.map(ing => {
      const { price, supplierName, unit: supplierUnit, supplierQty } = getIngredientPriceAndSupplier(ing.sku);
      
      const conversion = getUnitConversion(ing.unit, supplierUnit);
      const convertedQty = ing.quantity * conversion.factor;
      
      // Calculate cost: if recipe unit is gram-based (e.g. กรัม, g), divide by package quantity. Otherwise, multiply directly.
      const isGrams = (ing.unit || '').trim().toLowerCase() === 'กรัม' || (ing.unit || '').trim().toLowerCase() === 'g' || (ing.unit || '').trim().toLowerCase() === 'g.' || (ing.unit || '').trim().toLowerCase() === 'gram' || (ing.unit || '').trim().toLowerCase() === 'grams' || (ing.unit || '').trim().toLowerCase() === 'กรัม.';
      const divisor = isGrams ? supplierQty : 1;
      const ingCost = (convertedQty * price) / divisor;
      totalCost += ingCost;

      return {
        ...ing,
        price,
        supplierName,
        supplierUnit,
        conversionNote: conversion.note,
        convertedQty,
        cost: ingCost,
        stockLevel: 0,
        isSufficient: true
      };
    });

    return {
      items,
      totalCost,
      costPerPortion: activeRecipe.portions > 0 ? totalCost / activeRecipe.portions : 0
    };
  }, [activeRecipe, suppliers]);

  // Helper to calculate total cost for any recipe dynamically based on active supplier prices
  const getRecipeTotalCost = (recipe: typeof recipes[0]) => {
    let total = 0;
    recipe.ingredients.forEach(ing => {
      const { price, unit: supplierUnit, supplierQty } = getIngredientPriceAndSupplier(ing.sku);
      const conversion = getUnitConversion(ing.unit, supplierUnit);
      const convertedQty = ing.quantity * conversion.factor;
      
      const isGrams = (ing.unit || '').trim().toLowerCase() === 'กรัม' || (ing.unit || '').trim().toLowerCase() === 'g' || (ing.unit || '').trim().toLowerCase() === 'g.' || (ing.unit || '').trim().toLowerCase() === 'gram' || (ing.unit || '').trim().toLowerCase() === 'grams' || (ing.unit || '').trim().toLowerCase() === 'กรัม.';
      const divisor = isGrams ? supplierQty : 1;
      total += (convertedQty * price) / divisor;
    });
    return total;
  };

  // --- AI COGS ANALYZER STATES ---
  const [selectedModel, setSelectedModel] = useState<'restaurant' | 'trading' | 'service'>('restaurant');
  const [targetPrice, setTargetPrice] = useState<number>(150);
  const [laborCost, setLaborCost] = useState<number>(20);
  const [overheadCost, setOverheadCost] = useState<number>(15);
  const [packagingCost, setPackagingCost] = useState<number>(5);
  const [sourcingCost, setSourcingCost] = useState<number>(3);
  const [isDeliveryGpEnabled, setIsDeliveryGpEnabled] = useState<boolean>(false);
  const [deliveryGpPercent, setDeliveryGpPercent] = useState<number>(30);
  const [isTransactionFeeEnabled, setIsTransactionFeeEnabled] = useState<boolean>(false);
  const [transactionFeePercent, setTransactionFeePercent] = useState<number>(3);
  const [ownerLaborCost, setOwnerLaborCost] = useState<number>(15);
  const [suggestedPricingStrategy, setSuggestedPricingStrategy] = useState<'budget' | 'standard' | 'premium'>('standard');

  const divisor = selectedModel === 'service' ? 1 : 3;
  const maxSliderVal = useMemo(() => {
    return (targetPrice * 0.333) / divisor;
  }, [targetPrice, divisor]);

  // Cap current costs dynamically if they exceed the maxSliderVal due to targetPrice changing
  React.useEffect(() => {
    if (laborCost > maxSliderVal) {
      setLaborCost(maxSliderVal);
    }
    if (overheadCost > maxSliderVal) {
      setOverheadCost(maxSliderVal);
    }
    if (ownerLaborCost > maxSliderVal) {
      setOwnerLaborCost(maxSliderVal);
    }
  }, [maxSliderVal]);

  // Sync / Reset when active recipe or its cost changes
  React.useEffect(() => {
    if (activeRecipeCostAnalysis && activeRecipeCostAnalysis.costPerPortion > 0) {
      const rawCost = activeRecipeCostAnalysis.costPerPortion;
      const initialTargetPrice = Math.round(rawCost * 3) || 120;
      setTargetPrice(initialTargetPrice);
      
      const div = selectedModel === 'service' ? 1 : 3;
      const initialMaxVal = (initialTargetPrice * 0.333) / div;
      
      setLaborCost(initialMaxVal);
      setOverheadCost(initialMaxVal);
      setOwnerLaborCost(initialMaxVal);
      setPackagingCost(5);
      setSourcingCost(3);
      setIsDeliveryGpEnabled(false);
      setIsTransactionFeeEnabled(false);
    }
  }, [activeRecipeId, activeRecipeCostAnalysis?.costPerPortion]);

  // Derived COGS based on model
  const rawCost = activeRecipeCostAnalysis?.costPerPortion || 0;
  
  const suggestedPrice = useMemo(() => {
    if (suggestedPricingStrategy === 'budget') {
      return rawCost / 0.40;
    } else if (suggestedPricingStrategy === 'premium') {
      return rawCost / 0.25;
    } else {
      return rawCost / 0.33;
    }
  }, [rawCost, suggestedPricingStrategy]);
  
  const gpFee = isDeliveryGpEnabled ? (targetPrice * (deliveryGpPercent / 100)) : 0;
  const transactionFee = isTransactionFeeEnabled ? (targetPrice * (transactionFeePercent / 100)) : 0;

  const totalCogs = useMemo(() => {
    if (selectedModel === 'trading') {
      // Trading Business: Raw cost (purchased goods) + packaging + shipping + GP + transaction
      return rawCost + packagingCost + sourcingCost + gpFee + transactionFee;
    } else if (selectedModel === 'service') {
      // Service Business: Raw cost (consumables) + labor + packaging + shipping + GP + transaction
      return rawCost + laborCost + packagingCost + sourcingCost + gpFee + transactionFee;
    } else {
      // Restaurant / Manufacturing Business: Raw cost + labor + overhead + packaging + sourcing + owner's labor + GP + transaction
      return rawCost + laborCost + overheadCost + packagingCost + sourcingCost + ownerLaborCost + gpFee + transactionFee;
    }
  }, [selectedModel, rawCost, laborCost, overheadCost, packagingCost, sourcingCost, ownerLaborCost, gpFee, transactionFee]);

  const netProfit = targetPrice - totalCogs;
  const profitMarginPercent = targetPrice > 0 ? (netProfit / targetPrice) * 100 : 0;
  const foodCostPercent = targetPrice > 0 ? (rawCost / targetPrice) * 100 : 0;

  // AI Strategic Analysis Text Generator
  const aiFeedback = useMemo(() => {
    if (rawCost === 0) {
      return {
        status: 'warning',
        advice: '⚠️ **วิเคราะห์จาก AI:** ยังไม่มีข้อมูลต้นทุนวัตถุดิบดิบที่คำนวณได้ กรุณาระบุและจับคู่สินค้าวัตถุดิบจากคู่ค้าที่มีราคาจำหน่ายเพื่อให้ AI สามารถประเมินโครงสร้างราคาได้อย่างถูกต้อง'
      };
    }
    
    if (netProfit < 0) {
      return {
        status: 'critical',
        advice: `⚠️ **วิเคราะห์กลยุทธ์จาก AI:** โครงสร้างราคาปัจจุบันจะทำให้คุณ **ขาดทุน** สุทธิ ฿${Math.abs(netProfit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ต่อจาน! ต้นทุนขายจริง (฿${totalCogs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}) สูงกว่าราคาขายเป้าหมาย (฿${targetPrice.toLocaleString()}) แนะนำให้ปรับตั้งราคาขายเป็นอย่างน้อย ฿${(totalCogs * 1.3).toFixed(0)} เพื่อสร้างอัตรากำไรที่คุ้มทุน หรือเลือกปิดการใช้งานเดลิเวอรี่ที่มีค่า GP สูง`
      };
    }
    
    if (foodCostPercent > 45) {
      return {
        status: 'warning',
        advice: `⚠️ **วิเคราะห์กลยุทธ์จาก AI:** สัดส่วนต้นทุนวัตถุดิบ (Food Cost) อยู่ในระดับเสี่ยงที่ **${foodCostPercent.toFixed(1)}%** (มาตรฐานร้านอาหารไม่ควรเกิน 30-35%) หากราคาตลาดของวัตถุดิบขยับขึ้น คุณอาจเผชิญกับภาวะเท่าทุน ควรพิจารณาปรับราคาขายเป้าหมายเพิ่มขึ้นเป็น ฿${(rawCost * 3).toFixed(0)} หรือหั่นซอยต้นทุนดำเนินการเพื่อคงกำไร`
      };
    }
    
    if (profitMarginPercent < 15) {
      return {
        status: 'warning',
        advice: `⚠️ **วิเคราะห์กลยุทธ์จาก AI:** เมนูนี้สร้างกำไรสุทธิค่อนข้างบางที่ **${profitMarginPercent.toFixed(1)}%** เนื่องจากต้นทุนดำเนินการค่อนข้างสูง ควรควบคุมค่าใช้จ่ายอื่น ๆ หรือขยับราคาเป้าหมายขึ้น`
      };
    }

    return {
      status: 'success',
      advice: `✅ **วิเคราะห์กลยุทธ์จาก AI:** โครงสร้างราคาและอัตรากำไรขั้นต้นของคุณอยู่ในเกณฑ์ที่ปลอดภัยและดีเยี่ยม (**${profitMarginPercent.toFixed(1)}%**) แนะนำให้คงมาตรฐานการผลิตและคุมต้นทุนนี้ต่อยอด`
    };
  }, [rawCost, netProfit, totalCogs, targetPrice, foodCostPercent, profitMarginPercent]);

  // Handle Order Ingredients
  const handleOrderIngredients = () => {
    if (!activeRecipe) return;
    const itemsToAdd = activeRecipeCostAnalysis.items.map(ing => {
      return {
        sku: ing.sku,
        name: ing.name,
        price: ing.price,
        qtyNeeded: ing.convertedQty !== undefined ? ing.convertedQty : ing.quantity,
        supplier: ing.supplierName,
        unit: ing.supplierUnit || ing.unit
      };
    }).filter(item => item.qtyNeeded > 0);

    if (itemsToAdd.length === 0) {
      showAlert('สูตรอาหารไม่มีรายการวัตถุดิบที่ต้องการระบุสั่งซื้อ!', 'NO INGREDIENTS // ไม่มีรายการวัตถุดิบ');
      return;
    }

    addToCart(itemsToAdd);
    setActiveTab('checkout');
  };

  // Form helpers
  const handleOpenAdd = () => {
    // Generate an unused default recipe ID
    let nextNum = recipes.length + 1;
    let proposedId = `RCP-${String(nextNum).padStart(2, '0')}`;
    while (recipes.some(r => r.id.toLowerCase() === proposedId.toLowerCase())) {
      nextNum++;
      proposedId = `RCP-${String(nextNum).padStart(2, '0')}`;
    }
    setCustomRecipeId(proposedId);
    setRecipeName('');
    setPortions(10);
    setCategory('จานหลัก');
    setIngFormList([{ sku: '', name: '', quantity: '1', unit: 'กรัม' }]);
    setFormMode('add');
    setIsFormOpen(true);
  };

  const handleOpenEdit = () => {
    if (!activeRecipe) return;
    setCustomRecipeId(activeRecipe.id);
    setRecipeName(activeRecipe.name);
    setPortions(activeRecipe.portions);
    setCategory(activeRecipe.category);
    setIngFormList(activeRecipe.ingredients.map(ing => ({ ...ing, quantity: ing.quantity.toString() })));
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleOpenEditForRecipe = (recipe: Recipe) => {
    setActiveRecipeId(recipe.id);
    setCustomRecipeId(recipe.id);
    setRecipeName(recipe.name);
    setPortions(recipe.portions);
    setCategory(recipe.category);
    setIngFormList(recipe.ingredients.map(ing => ({ ...ing, quantity: ing.quantity.toString() })));
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleAddIngRow = () => {
    setIngFormList([...ingFormList, { sku: '', name: '', quantity: '1', unit: 'กรัม' }]);
  };

  const handleRemoveIngRow = (idx: number) => {
    setIngFormList(ingFormList.filter((_, i) => i !== idx));
  };

  const handleIngChange = (idx: number, field: keyof RecipeIngredient, value: string | number) => {
    const newList = [...ingFormList];
    if (field === 'sku') {
      const skuVal = value as string;
      newList[idx].sku = skuVal;
      
      // Auto-resolve item name and unit from catalogs or inventory
      let resolvedName = '';
      let resolvedUnit = 'กรัม';
      
      // Check in suppliers catalogs first
      suppliers.forEach(s => {
        const item = s.items.find(i => i.sku.toLowerCase() === skuVal.toLowerCase());
        if (item) {
          resolvedName = item.name;
          resolvedUnit = 'กรัม'; // Keep recipe unit as 'กรัม'
        }
      });
      
      // Check in suppliers catalogs only since inventory system is removed

      if (resolvedName) {
        newList[idx].name = resolvedName;
        newList[idx].unit = resolvedUnit;
      }
    } else if (field === 'quantity') {
      newList[idx].quantity = value;
    } else {
      (newList[idx] as any)[field] = value;
    }
    setIngFormList(newList);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeName || ingFormList.length === 0) return;

    if (!customRecipeId.trim()) {
      showAlert('กรุณากรอกรหัสสูตรอาหาร', 'REQUIRED FIELD // รหัสสูตรอาหาร');
      return;
    }

    if (isIdDuplicate) {
      showAlert('รหัสสูตรอาหารนี้ถูกใช้งานไปแล้ว กรุณาเลือกใช้รหัสอื่น', 'DUPLICATE ID // รหัสสูตรซ้ำซ้อน');
      return;
    }

    // Filter rows with missing sku and parse quantity to float
    const parsedIngredients = ingFormList
      .filter(ing => ing.sku && ing.name)
      .map(ing => ({
        sku: ing.sku,
        name: ing.name,
        quantity: parseFloat(ing.quantity.toString()) || 0,
        unit: ing.unit
      }));

    if (parsedIngredients.length === 0) {
      showAlert('กรุณากรอกรหัสและเลือกวัตถุดิบอย่างน้อย 1 รายการ', 'REQUIRED FIELDS // ข้อมูลไม่ครบถ้วน');
      return;
    }

    const formattedId = customRecipeId.trim().toUpperCase();

    if (formMode === 'add') {
      const newRecipe: Recipe = {
        id: formattedId,
        name: recipeName,
        category,
        portions,
        ingredients: parsedIngredients
      };
      addRecipe(newRecipe);
      handleSelectRecipeAndSetQuery(newRecipe.id);
    } else if (formMode === 'edit' && activeRecipe) {
      updateRecipe(activeRecipe.id, {
        id: formattedId,
        name: recipeName,
        category,
        portions,
        ingredients: parsedIngredients
      });
      handleSelectRecipeAndSetQuery(formattedId);
    }

    setIsFormOpen(false);
  };

  const handleDeleteRecipe = (id: string, nameStr: string) => {
    showConfirm(
      `คุณต้องการลบสูตรอาหาร "${nameStr}" ใช่หรือไม่?`,
      () => {
        deleteRecipe(id);
        // Select another recipe
        const remaining = recipes.filter(r => r.id !== id);
        if (remaining.length > 0) {
          setActiveRecipeId(remaining[0].id);
        } else {
          setActiveRecipeId(null);
        }
      }
    );
  };

  // Get list of unique supplier items to help auto-complete
  const allSupplierSkus = useMemo(() => {
    const list: Array<{ sku: string; name: string; unit: string; supplier: string }> = [];
    suppliers.forEach(s => {
      s.items.forEach(item => {
        if (!list.some(l => l.sku === item.sku)) {
          list.push({ sku: item.sku, name: item.name, unit: item.unit, supplier: s.name });
        }
      });
    });
    return list;
  }, [suppliers]);

  return (
    <div className="relative max-w-7xl mx-auto">
      {/* Decorative center page divider / open book spine for the 2-page layout on large screens */}
      <div className="hidden lg:block absolute left-1/2 top-4 bottom-4 w-[1px] bg-gradient-to-b from-transparent via-[#dfb15b]/20 to-transparent -translate-x-1/2 z-10 pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
        {/* Left Page - Recipe directory */}
        <div className="space-y-4">
          <div className="bg-[#111827] border border-[#dfb15b]/25 p-5 flex flex-col h-full text-left rounded-2xl shadow-xl relative overflow-hidden">
            {/* Book Page Corner Effect */}
            <div className="absolute top-0 right-0 w-8 h-8 bg-[#dfb15b]/5 border-b border-l border-[#dfb15b]/15 rounded-bl-lg pointer-events-none" />
            
            <div className="flex justify-between items-center pb-3 border-b border-white/10 mb-4">
              <div className="flex flex-col">
                <span className="text-[8px] font-bold text-slate-500 font-mono tracking-widest uppercase">PAGE 01 // INDEX</span>
                <h3 className="text-xs font-black tracking-widest uppercase font-mono flex items-center gap-1.5 text-[#dfb15b]">
                  <BookOpen className="w-4 h-4 text-[#dfb15b]" />
                  RECIPE JOURNAL // สารบัญสูตร
                </h3>
              </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleRefreshCosts}
                disabled={isRefreshing}
                className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-neutral-400 hover:text-[#dfb15b] border border-white/5 transition-all cursor-pointer"
                title="คำนวณราคาต้นทุนใหม่จากข้อมูลล่าสุด"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#dfb15b]' : ''}`} />
              </button>
              <button
                onClick={handleOpenAdd}
                className="p-1.5 rounded bg-[#dfb15b] hover:bg-[#c5993f] text-slate-950 font-bold transition-all cursor-pointer"
                title="เพิ่มสูตรอาหารใหม่"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Search and Filters bar */}
          <div className="space-y-2 mb-4 bg-slate-900/40 p-2.5 rounded-xl border border-white/5">
            {/* Search input with icon */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อสูตร หรือรหัสสูตร..."
                className="w-full h-8 pl-8 pr-8 bg-black/60 border border-white/10 text-xs text-white rounded-lg focus:outline-hidden focus:border-[#dfb15b] font-sans placeholder-neutral-500"
              />
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Category Pills Filter */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-thin">
              {uniqueCategories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-sans whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                    selectedCategory === cat
                      ? 'bg-[#dfb15b] border-[#dfb15b] text-neutral-950 font-black'
                      : 'bg-slate-950 border-white/5 text-neutral-400 hover:text-white hover:border-white/15'
                  }`}
                >
                  {cat === 'ทั้งหมด' ? 'ทั้งหมด // ALL' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2 overflow-y-auto max-h-[520px] pr-1 scrollbar-thin">
            {filteredRecipes.length === 0 ? (
              <div className="col-span-full py-12 text-center text-neutral-600 font-mono text-xs">
                ไม่พบสูตรอาหารที่ตรงกับเงื่อนไข
              </div>
            ) : (
              filteredRecipes.map((r) => {
                const totalCost = getRecipeTotalCost(r);
                const isSelected = activeRecipeId === r.id;
                const recipeCode = r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => {
                      handleSelectRecipeAndSetQuery(r.id);
                      setTimeout(() => {
                        const el = document.getElementById('recipe-ledger-section');
                        if (el) {
                          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }, 100);
                    }}
                    className={`group relative rounded-xl flex flex-col items-center justify-center p-2 text-center border cursor-pointer select-none transition-all duration-200 aspect-square ${
                      isSelected 
                        ? 'border-[#dfb15b] bg-[#dfb15b]/10 shadow-lg shadow-[#dfb15b]/5 ring-1 ring-[#dfb15b]/30' 
                        : 'border-white/5 bg-slate-900/40 hover:border-white/15 hover:bg-slate-800/40'
                    }`}
                  >
                    {/* Hover actions */}
                    <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 pointer-events-none group-hover:pointer-events-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectRecipeAndSetQuery(r.id, true);
                          handleOpenEditForRecipe(r);
                        }}
                        className="p-0.5 rounded bg-slate-950 hover:bg-[#dfb15b] text-slate-400 hover:text-neutral-950 border border-white/10 hover:border-transparent transition-all cursor-pointer shadow-sm"
                        title="แก้ไขสูตร"
                      >
                        <Edit2 className="w-2.5 h-2.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRecipe(r.id, r.name);
                        }}
                        className="p-0.5 rounded bg-slate-950 hover:bg-rose-600 text-slate-400 hover:text-white border border-white/10 hover:border-transparent transition-all cursor-pointer shadow-sm"
                        title="ลบสูตร"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    {/* Avatar Icon */}
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center bg-gradient-to-br ${getCategoryColor(r.category)} border shadow-inner shrink-0 mb-1.5 group-hover:scale-105 transition-transform duration-300`}>
                      <span className="text-base filter drop-shadow-sm select-none">{getRecipeIcon(r.name, r.category)}</span>
                    </div>

                    {/* Code & Name Label */}
                    <div className="space-y-0.5 w-full">
                      <span className="text-[8px] font-mono font-bold tracking-wider text-[#dfb15b]/90 block truncate" title={r.id}>
                        {formatRecipeId(recipeCode)}
                      </span>
                      <h4 className={`text-[9px] font-black line-clamp-1 leading-tight tracking-wide transition-colors ${isSelected ? 'text-[#dfb15b]' : 'text-slate-200 group-hover:text-white'}`} title={r.name}>
                        {r.name}
                      </h4>
                      <div className="flex items-center justify-center gap-1 text-[8px] font-mono text-neutral-500 mt-1">
                        <span className="bg-white/5 px-1 rounded-sm text-neutral-400 font-bold shrink-0">{r.portions}ที่</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-semibold">฿{Math.round(totalCost)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

        {/* Right Page - Detailed analysis & Recipe ledger */}
        <div id="recipe-ledger-section" className="text-left">
          {activeRecipe ? (
            <div className="bg-[#111827] border border-[#dfb15b]/25 p-5 flex flex-col rounded-2xl shadow-xl relative overflow-hidden space-y-6">
              {/* Book Page Corner Effect (Mirrored for right page) */}
              <div className="absolute top-0 left-0 w-8 h-8 bg-[#dfb15b]/5 border-b border-r border-[#dfb15b]/15 rounded-br-lg pointer-events-none" />
              
              <div className="flex justify-between items-start pb-2 border-b border-white/10 mb-1">
                <div className="flex flex-col">
                  <span className="text-[8px] font-bold text-slate-500 font-mono tracking-widest uppercase">PAGE 02 // DETAILED LEDGER</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#dfb15b]/10 border border-[#dfb15b]/25 text-[8px] text-[#dfb15b] font-mono tracking-widest font-black uppercase mt-1 w-max">
                    {activeRecipe.category}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-slate-400 font-mono block">สูตรที่เปิดอ่าน</span>
                  <span className="text-xs font-bold text-white font-sans">{activeRecipe.name}</span>
                </div>
              </div>

              {/* Header / Portion info */}
              <div className="bg-slate-900/40 border border-white/5 p-4 flex flex-col gap-4 rounded-xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="text-left space-y-1">
                    <h3 className="text-sm font-extrabold text-white">{activeRecipe.name}</h3>
                    <p className="text-[10px] text-neutral-400 font-mono">
                      สัดส่วนทำกินมาตรฐาน: สำหรับเสิร์ฟ {activeRecipe.portions} ที่
                    </p>
                  </div>

                  {/* Right-aligned small sub-menu actions */}
                  <div className="flex items-center gap-1.5 self-stretch md:self-auto bg-slate-900/80 p-1 rounded-lg border border-white/5 shadow-inner">
                    <button
                      onClick={handleRefreshCosts}
                      disabled={isRefreshing}
                      className="flex-1 md:flex-none px-2.5 h-7 rounded bg-slate-800/80 hover:bg-slate-700 text-[9px] text-[#dfb15b] hover:text-white font-mono font-bold flex items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                      title="คำนวณราคาวัตถุดิบทั้งหมดใหม่เป็นราคาคู่ค้าปัจจุบัน"
                    >
                      <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-[#dfb15b]' : 'text-[#dfb15b]'}`} />
                      <span>คำนวณใหม่</span>
                    </button>
                  <button
                    onClick={handleOpenEdit}
                    className="flex-1 md:flex-none px-2.5 h-7 rounded bg-slate-800/80 hover:bg-slate-700 text-[9px] text-slate-300 hover:text-white font-mono font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3 text-[#dfb15b]" />
                    <span>แก้ไข</span>
                  </button>
                  <button
                    onClick={() => handleDeleteRecipe(activeRecipe.id, activeRecipe.name)}
                    className="px-2.5 h-7 rounded bg-rose-950/20 hover:bg-rose-900/30 text-[9px] text-rose-400 hover:text-rose-300 font-mono font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3 text-rose-400" />
                    <span>ลบสูตร</span>
                  </button>
                </div>
              </div>

              {/* Enhanced portion showing Recipe ingredients & latest raw prices */}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold tracking-tight uppercase font-mono text-neutral-400">
                    INGREDIENT CATALOGUE & CURRENT PRICES // รายการวัตถุดิบและราคาซื้อจริง
                  </h4>
                  <span className="text-[9px] text-neutral-500 font-mono">วัตถุดิบทั้งหมด {activeRecipeCostAnalysis.items.length} รายการ</span>
                </div>
                
                <div className="flex flex-col gap-2">
                  {activeRecipeCostAnalysis.items.map(ing => (
                    <div 
                      key={ing.sku} 
                      className="p-3 bg-slate-900/40 border border-white/5 hover:border-[#dfb15b]/30 rounded-lg transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex flex-col gap-0.5 text-left min-w-[140px]">
                        <span className="text-xs font-bold text-slate-100">{ing.name}</span>
                        <span className="text-[8px] text-slate-500 font-mono">SKU: {ing.sku}</span>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[10px] font-mono text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-500">ปริมาณที่ใช้:</span>
                          <span className="text-slate-200 font-semibold">{ing.quantity} {ing.unit}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-500">ราคาคู่ค้า:</span>
                          <span className="text-emerald-400 font-semibold">฿{ing.price.toFixed(2)}/{ing.supplierUnit}</span>
                        </div>
                      </div>

                      <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-white/5 pt-1.5 sm:pt-0">
                        <span className="text-[8px] text-slate-500 font-mono uppercase block sm:hidden">มูลค่าต้นทุน</span>
                        <div>
                          <span className="text-[10px] text-slate-400 font-mono mr-1.5 hidden sm:inline">มูลค่าต้นทุน:</span>
                          <span className="text-[#dfb15b] font-mono font-bold text-xs">
                            ฿{ing.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pricing Cost analysis Widget */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Cost Card 1 */}
              <div className="bg-[#0D0D0D] border border-white/5 p-4 flex items-center gap-4 text-left">
                <div className="p-3 bg-emerald-950/30 border border-emerald-900/30 text-emerald-400 rounded-none shrink-0">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[9px] font-black tracking-widest text-neutral-500 font-mono uppercase">
                    Total Raw Cost // ต้นทุนรวมสูตร
                  </p>
                  <h4 className="text-2xl font-black font-mono text-emerald-400 mt-1">
                    ฿{activeRecipeCostAnalysis.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h4>
                  <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
                    รวมวัตถุดิบทุกชนิดในสูตรสำหรับ {activeRecipe.portions} ที่
                  </p>
                </div>
              </div>

              {/* Cost Card 2 */}
              <div className="bg-[#0D0D0D] border border-white/5 p-4 flex items-center gap-4 text-left">
                <div className="p-3 bg-cyan-950/30 border border-cyan-900/30 text-cyan-400 rounded-none shrink-0">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[9px] font-black tracking-widest text-neutral-500 font-mono uppercase">
                    Cost Per Serving // ต้นทุนต่อที่เสิร์ฟ
                  </p>
                  <h4 className="text-2xl font-black font-mono text-cyan-400 mt-1">
                    ฿{activeRecipeCostAnalysis.costPerPortion.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h4>
                  <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
                    ต้นทุนเฉลี่ยดิบโดยเฉลี่ยต่อจานในสเกลเสิร์ฟนี้
                  </p>
                </div>
              </div>
            </div>

            {/* B2B CULINARY SCALING & PORTION COST SIMULATOR */}
            <div className="bg-[#111827] border border-[#dfb15b]/30 p-5 space-y-5 rounded-xl text-left shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#dfb15b]/10 text-[#dfb15b] border border-[#dfb15b]/20 rounded-md">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold tracking-tight uppercase font-mono text-white flex items-center gap-1">
                      B2B YIELD & PORTION COST SIMULATOR // เครื่องมือคำนวณสเกลสูตรและจานทุน B2B
                    </h4>
                    <p className="text-[9px] text-neutral-400 font-mono mt-0.5">
                      จำลองการปรับสัดส่วน ยอดเสิร์ฟ และราคาซื้อส่วนผสมเพื่อวิเคราะห์ต้นทุนต่อ portion แบบเรียลไทม์
                    </p>
                  </div>
                </div>
                {(Object.keys(simulatedPrices).length > 0 || Object.keys(simulatedQuantities).length > 0 || calcYield !== (activeRecipe?.portions || 10)) && (
                  <button
                    onClick={() => {
                      setCalcYield(activeRecipe?.portions || 10);
                      setSimulatedPrices({});
                      setSimulatedQuantities({});
                      showAlert('ล้างการจำลองข้อมูลทั้งหมดกลับเป็นค่ามาตรฐานเรียบร้อยแล้ว', 'RESET SUCCESS // ล้างค่าจำลองสำเร็จ');
                    }}
                    className="px-2.5 py-1 bg-neutral-900 border border-white/10 hover:border-rose-500/50 text-neutral-400 hover:text-rose-400 font-mono text-[8.5px] uppercase tracking-wider rounded-md transition-all cursor-pointer flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>ล้างค่าจำลอง</span>
                  </button>
                )}
              </div>

              {/* Portion Selector Control Group */}
              <div className="bg-neutral-950/50 border border-white/5 p-4 rounded-xl space-y-3.5">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1 text-left">
                    <span className="text-[10px] font-bold text-neutral-400 font-mono uppercase block">
                      Target Yield (ที่/เสิร์ฟ) // จำนวนจานที่ต้องการสเกล
                    </span>
                    <p className="text-[9px] text-neutral-500 font-mono">
                      ปรับเพิ่ม-ลด หรือกรอกตามจริงเพื่อคำนวณปริมาณส่วนผสมที่จะเปลี่ยนไปโดยอัตโนมัติ
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Decrement controls */}
                    <button
                      onClick={() => setCalcYield(prev => Math.max(1, prev - 5))}
                      className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-[#dfb15b] border border-white/5 rounded-md font-mono text-xs cursor-pointer select-none"
                    >
                      -5
                    </button>
                    <button
                      onClick={() => setCalcYield(prev => Math.max(1, prev - 1))}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-[#dfb15b] border border-white/5 rounded-md font-mono text-xs cursor-pointer select-none"
                    >
                      -1
                    </button>

                    {/* Numeric Input */}
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={calcYield}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          setCalcYield(val);
                        }
                      }}
                      className="w-16 h-8 text-center bg-black border border-white/10 text-white font-mono text-xs focus:outline-hidden focus:border-[#dfb15b] rounded-md"
                    />

                    {/* Increment controls */}
                    <button
                      onClick={() => setCalcYield(prev => Math.min(10000, prev + 1))}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-[#dfb15b] border border-white/5 rounded-md font-mono text-xs cursor-pointer select-none"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => setCalcYield(prev => Math.min(10000, prev + 5))}
                      className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-[#dfb15b] border border-white/5 rounded-md font-mono text-xs cursor-pointer select-none"
                    >
                      +5
                    </button>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-3">
                  <span className="text-[9px] font-bold text-neutral-500 font-mono mr-1">QUICK PRESETS:</span>
                  {[5, 10, 20, 50, 100, 200, 500].map(p => (
                    <button
                      key={p}
                      onClick={() => setCalcYield(p)}
                      className={`px-2.5 py-1 text-[9px] font-mono font-semibold rounded-md transition-all cursor-pointer ${
                        calcYield === p
                          ? 'bg-[#dfb15b] text-neutral-950 font-bold'
                          : 'bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-white/5'
                      }`}
                    >
                      {p} เสิร์ฟ
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Interactive Ingredient Simulation Table */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-neutral-400 font-mono uppercase block">
                    INGREDIENTS COGS TUNER // ตารางจำลองส่วนผสมและต้นทุนวัตถุดิบ
                  </span>
                  <span className="text-[8.5px] text-amber-500 font-mono block">
                    * แก้ไขปริมาณมาตรฐาน หรือ ราคาคู่ค้า เพื่อทดสอบต้นทุนได้อย่างอิสระ
                  </span>
                </div>

                <div className="border border-white/5 rounded-xl overflow-hidden bg-neutral-950/30">
                  <div className="overflow-x-auto">
                    <table className="w-full text-[10px] font-mono text-slate-300">
                      <thead>
                        <tr className="bg-slate-900/60 border-b border-white/5 text-[9px] text-slate-400 uppercase">
                          <th className="px-3 py-2 text-left font-bold">ชื่อส่วนผสม / SKU</th>
                          <th className="px-3 py-2 text-center font-bold">ปริมาณมาตรฐาน ({activeRecipe?.portions} ที่)</th>
                          <th className="px-3 py-2 text-center font-bold">ปริมาณสเกลจริง ({calcYield} ที่)</th>
                          <th className="px-3 py-2 text-right font-bold">ราคาซัพพลายเออร์ (฿)</th>
                          <th className="px-3 py-2 text-right font-bold">รวมต้นทุน (฿)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {simulatedCostAnalysis.items.map(ing => {
                          return (
                            <tr key={ing.sku} className="hover:bg-white/2 transition-colors">
                              {/* Name & SKU */}
                              <td className="px-3 py-2.5 text-left">
                                <span className="text-xs font-semibold text-slate-100 font-sans block">{ing.name}</span>
                                <span className="text-[8px] text-slate-500 block">SKU: {ing.sku}</span>
                              </td>
                              
                              {/* Quantity Editor */}
                              <td className="px-3 py-2.5 text-center">
                                <div className="inline-flex items-center gap-1 bg-black px-1.5 py-0.5 rounded-md border border-white/10">
                                  <input
                                    type="text"
                                    value={ing.baseQty}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      if (!isNaN(val) && val >= 0) {
                                        setSimulatedQuantities(prev => ({ ...prev, [ing.sku]: val }));
                                      } else if (e.target.value === '') {
                                        const { [ing.sku]: _, ...rest } = simulatedQuantities;
                                        setSimulatedQuantities(rest);
                                      }
                                    }}
                                    className="w-10 text-center bg-transparent border-0 p-0 text-white font-mono text-[10px] focus:ring-0 focus:outline-hidden"
                                  />
                                  <span className="text-[9px] text-slate-500">{ing.unit}</span>
                                </div>
                                {ing.isOverriddenQty && (
                                  <span className="text-[7.5px] text-amber-500 block mt-0.5 font-bold uppercase">CUSTOM QUANTITY</span>
                                )}
                              </td>

                              {/* Scaled Quantity Display */}
                              <td className="px-3 py-2.5 text-center font-bold text-slate-200">
                                {ing.scaledQty.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 3 })} {ing.unit}
                              </td>

                              {/* Price Editor */}
                              <td className="px-3 py-2.5 text-right">
                                <div className="inline-flex items-center gap-1 bg-black px-1.5 py-0.5 rounded-md border border-white/10 max-w-[100px]">
                                  <span className="text-neutral-500 text-[9.5px]">฿</span>
                                  <input
                                    type="text"
                                    value={ing.price}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      if (!isNaN(val) && val >= 0) {
                                        setSimulatedPrices(prev => ({ ...prev, [ing.sku]: val }));
                                      } else if (e.target.value === '') {
                                        const { [ing.sku]: _, ...rest } = simulatedPrices;
                                        setSimulatedPrices(rest);
                                      }
                                    }}
                                    className="w-12 text-right bg-transparent border-0 p-0 text-white font-mono text-[10px] focus:ring-0 focus:outline-hidden"
                                  />
                                  <span className="text-[8px] text-slate-500">/{ing.supplierUnit}</span>
                                </div>
                                {ing.isOverriddenPrice && (
                                  <span className="text-[7.5px] text-amber-500 block mt-0.5 font-bold uppercase">CUSTOM PRICE</span>
                                )}
                              </td>

                              {/* Total Cost for this ingredient */}
                              <td className="px-3 py-2.5 text-right text-[#dfb15b] font-bold">
                                ฿{ing.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Dynamic Simulation Calculation Results */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-white/5 pt-4">
                {/* Simulated Total Batch Cost */}
                <div className="bg-neutral-950 p-3 rounded-lg border border-white/5 flex flex-col justify-center">
                  <span className="text-[8.5px] text-neutral-400 font-mono uppercase block">TOTAL BATCH COST // ต้นทุนรวมชุดสเกล</span>
                  <div className="text-lg font-black text-emerald-400 font-mono mt-1">
                    ฿{simulatedCostAnalysis.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <span className="text-[8px] text-neutral-500 font-mono block mt-0.5 font-bold uppercase">รวมของ {calcYield} เสิร์ฟที่จำลอง</span>
                </div>

                {/* Simulated Cost per Portion */}
                <div className="bg-neutral-950 p-3 rounded-lg border border-white/5 flex flex-col justify-center">
                  <span className="text-[8.5px] text-neutral-400 font-mono uppercase block">SIMULATED PORTION COST // ต้นทุนจำลองต่อเสิร์ฟ</span>
                  <div className="text-lg font-black text-cyan-400 font-mono mt-1">
                    ฿{simulatedCostAnalysis.costPerPortion.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center justify-center gap-1 mt-0.5">
                    {simulatedCostAnalysis.costPerPortion > activeRecipeCostAnalysis.costPerPortion ? (
                      <span className="text-[7.5px] text-rose-400 font-bold uppercase">▲ +{(simulatedCostAnalysis.costPerPortion - activeRecipeCostAnalysis.costPerPortion).toFixed(2)} บาท/จาน</span>
                    ) : simulatedCostAnalysis.costPerPortion < activeRecipeCostAnalysis.costPerPortion ? (
                      <span className="text-[7.5px] text-emerald-400 font-bold uppercase">▼ -{(activeRecipeCostAnalysis.costPerPortion - simulatedCostAnalysis.costPerPortion).toFixed(2)} บาท/จาน</span>
                    ) : (
                      <span className="text-[7.5px] text-slate-500 font-mono uppercase">ตรงกับค่ามาตรฐานหลัก</span>
                    )}
                  </div>
                </div>

                {/* Recommended selling price based on simulated portions */}
                <div className="bg-neutral-950 p-3 rounded-lg border border-[#dfb15b]/10 flex flex-col justify-center">
                  <span className="text-[8.5px] text-[#dfb15b] font-mono uppercase block">SUGGESTED PRICE // ราคาแนะนำ (FC 33%)</span>
                  <div className="text-lg font-black text-[#dfb15b] font-mono mt-1">
                    ฿{(simulatedCostAnalysis.costPerPortion / 0.33).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </div>
                  <span className="text-[8px] text-neutral-500 font-mono block mt-0.5">ประเมินเพื่อรักษาสัดส่วนต้นทุน 33%</span>
                </div>
              </div>
            </div>

            {/* Suggested Selling Price Widget */}
            <div className="bg-[#0D0D0D] border border-white/5 p-4 text-left space-y-3.5 rounded-xl">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#dfb15b]/10 text-[#dfb15b] border border-[#dfb15b]/20 rounded-md shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black tracking-widest text-[#dfb15b] font-mono uppercase">
                      Suggested Pricing Options // ระบบแนะนำการตั้งราคาขายแบบคร่าวๆ
                    </h5>
                    <p className="text-[8.5px] text-neutral-500 font-mono">
                      ประเมินราคาที่ควรขายเพื่อควบคุมสัดส่วนฟู้ดคอสต์ (Food Cost) ให้เหมาะสม
                    </p>
                  </div>
                </div>
                
                {/* Strategy Selector Chips */}
                <div className="flex items-center gap-1 bg-neutral-900/80 p-1 border border-white/5 rounded-lg select-none self-start lg:self-auto shrink-0">
                  {[
                    { id: 'budget', label: 'เน้นขายง่าย / คุ้มค่า (Food Cost 40%)', labelShort: 'คุ้มค่า (FC 40%)' },
                    { id: 'standard', label: 'เกณฑ์มาตรฐานทั่วไป (Food Cost 33%)', labelShort: 'มาตรฐาน (FC 33%)' },
                    { id: 'premium', label: 'เน้นกำไรสูง / คาเฟ่พรีเมียม (Food Cost 25%)', labelShort: 'พรีเมียม (FC 25%)' },
                  ].map((strat) => (
                    <button
                      key={strat.id}
                      onClick={() => setSuggestedPricingStrategy(strat.id as any)}
                      className={`px-2.5 py-1 rounded text-[8.5px] font-bold font-sans transition-all cursor-pointer ${
                        suggestedPricingStrategy === strat.id
                          ? 'bg-[#dfb15b] text-neutral-950 font-black shadow-sm'
                          : 'text-neutral-400 hover:text-white hover:bg-white/5'
                      }`}
                      title={strat.label}
                    >
                      {strat.labelShort}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Preview & Apply Button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-neutral-950/80 p-3 px-3.5 border border-[#dfb15b]/15 rounded-lg">
                <div className="space-y-1">
                  <div className="text-[9px] text-neutral-400 font-sans flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#dfb15b] inline-block animate-pulse"></span>
                    ราคาขายแนะนำแบบคร่าวๆ:
                    <span className="text-neutral-500 font-mono text-[8.5px]">
                      ({suggestedPricingStrategy === 'budget' ? 'สูตร: ต้นทุนดิบ / 0.40' : suggestedPricingStrategy === 'premium' ? 'สูตร: ต้นทุนดิบ / 0.25' : 'สูตร: ต้นทุนดิบ / 0.33'})
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black font-mono text-[#dfb15b] tracking-tight">
                      ฿{suggestedPrice.toFixed(2)}
                    </span>
                    <span className="text-[8px] text-neutral-500 font-mono bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                      ส่วนต่างกำไรขั้นต้น: +฿{(suggestedPrice - activeRecipeCostAnalysis.costPerPortion).toFixed(2)} / จาน
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const priceVal = Math.round(suggestedPrice);
                    setTargetPrice(priceVal);
                    showAlert(
                      `ระบบนำราคาขายแนะนำ ฿${suggestedPrice.toFixed(2)} (ปัดเศษเป็น ฿${priceVal}) ไปกรอกในช่อง "ราคาขายตั้งเป้า (ต่อจาน)" ในส่วน PRICING & OPERATION เรียบร้อยแล้ว!`,
                      'APPLY PRICE SUCCESS // เชื่อมโยงราคาตั้งเป้าสำเร็จ'
                    );
                  }}
                  className="px-3.5 py-2.5 bg-gradient-to-r from-[#dfb15b]/15 to-[#dfb15b]/5 hover:from-[#dfb15b] hover:to-[#dfb15b] text-[#dfb15b] hover:text-neutral-950 border border-[#dfb15b]/25 hover:border-transparent font-bold font-sans text-[9px] uppercase tracking-wider rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>ใช้ราคานี้เป็นราคาตั้งเป้า</span>
                </button>
              </div>
            </div>

            {/* AI COGS STRATEGIC ANALYZER */}
            <div className="bg-[#0D0D0D] border border-white/5 p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#FF3E00]/10 text-[#FF3E00] border border-[#FF3E00]/20">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-bold tracking-tight uppercase font-mono text-white flex items-center gap-1">
                      AI COGS STRATEGIC ANALYZER // ประเมินต้นทุนขาย & วางแผนกำไรเชิงลึก
                    </h4>
                    <p className="text-[9px] text-neutral-500 font-mono mt-0.5">
                      วิเคราะห์ต้นทุนแฝง ปรับราคาตั้งเป้า และโครงสร้างส่วนต่างกำไรให้ปลอดภัยไม่เข้าเนื้อ
                    </p>
                  </div>
                </div>
                <span className="px-1.5 py-0.5 bg-emerald-950/30 border border-emerald-900/30 text-emerald-400 font-mono text-[8px] font-black uppercase">
                  ACTIVE ANALYSIS // วิเคราะห์เรียลไทม์
                </span>
              </div>

              {/* 3 Model Selection Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'trading', label: '1. ซื้อมา-ขายไป', desc: 'Trading / Reseller' },
                  { id: 'restaurant', label: '2. ผลิตขาย / ร้านอาหาร', desc: 'Manufacturing / F&B' },
                  { id: 'service', label: '3. บริการ / จัดเลี้ยง', desc: 'Service / Catering' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedModel(tab.id as any)}
                    className={`p-2 border text-left cursor-pointer transition-all ${
                      selectedModel === tab.id
                        ? 'border-[#FF3E00] bg-[#FF3E00]/5 text-white'
                        : 'border-white/5 bg-neutral-950 text-neutral-400 hover:border-white/10 hover:text-white'
                    }`}
                  >
                    <span className="block text-[10px] font-bold font-mono tracking-tight">{tab.label}</span>
                    <span className="block text-[8px] text-neutral-500 font-mono mt-0.5">{tab.desc}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic Formula Display */}
              <div className="bg-neutral-950/60 border border-white/5 p-4 text-[10px] text-neutral-400 font-mono text-left rounded-xl">
                <span className="text-[#FF3E00] font-black block uppercase text-[9px] mb-3.5 tracking-wider">
                  สูตรการคำนวณสำหรับโมเดลนี้ // COGS FORMULA
                </span>
                
                {(() => {
                  let formulaItems: Array<{ label: string; value: number; color: string }> = [];
                  let resultLabel = 'ต้นทุนขาย (COGS)';
                  
                  if (selectedModel === 'trading') {
                    formulaItems = [
                      { label: 'วัตถุดิบต้นทุน', value: rawCost, color: 'text-cyan-400' },
                      { label: 'ค่าบรรจุภัณฑ์', value: packagingCost, color: 'text-purple-400' },
                      { label: 'จัดซื้อ/ขนส่ง', value: sourcingCost, color: 'text-emerald-400' },
                      ...(isDeliveryGpEnabled ? [{ label: `ค่า GP (${deliveryGpPercent}%)`, value: gpFee, color: 'text-rose-400' }] : []),
                      ...(isTransactionFeeEnabled ? [{ label: `ค่าธรรมเนียม (${transactionFeePercent}%)`, value: transactionFee, color: 'text-amber-400' }] : []),
                    ];
                    resultLabel = 'ต้นทุนขาย (COGS)';
                  } else if (selectedModel === 'service') {
                    formulaItems = [
                      { label: 'ค่าแรงพนักงาน', value: laborCost, color: 'text-blue-400' },
                      { label: 'วัสดุสิ้นเปลือง', value: rawCost, color: 'text-cyan-400' },
                      { label: 'บรรจุภัณฑ์', value: packagingCost, color: 'text-purple-400' },
                      { label: 'ค่าเดินทาง', value: sourcingCost, color: 'text-emerald-400' },
                      ...(isDeliveryGpEnabled ? [{ label: `ค่า GP (${deliveryGpPercent}%)`, value: gpFee, color: 'text-rose-400' }] : []),
                      ...(isTransactionFeeEnabled ? [{ label: `ค่าธรรมเนียม (${transactionFeePercent}%)`, value: transactionFee, color: 'text-amber-400' }] : []),
                    ];
                    resultLabel = 'ต้นทุนบริการรวม';
                  } else {
                    formulaItems = [
                      { label: 'วัตถุดิบใช้ไป', value: rawCost, color: 'text-cyan-400' },
                      { label: 'ค่าแรงทางตรง', value: laborCost, color: 'text-blue-400' },
                      { label: 'ค่าใช้จ่ายในการผลิต', value: overheadCost, color: 'text-pink-400' },
                      { label: 'บรรจุภัณฑ์', value: packagingCost, color: 'text-purple-400' },
                      { label: 'ค่าใช้จ่ายในการจัดซื้อ', value: sourcingCost, color: 'text-emerald-400' },
                      { label: 'ค่าแรงเจ้าของกิจการ', value: ownerLaborCost, color: 'text-teal-400' },
                      ...(isDeliveryGpEnabled ? [{ label: `ค่า GP (${deliveryGpPercent}%)`, value: gpFee, color: 'text-rose-400' }] : []),
                      ...(isTransactionFeeEnabled ? [{ label: `ค่าธรรมเนียม (${transactionFeePercent}%)`, value: transactionFee, color: 'text-amber-400' }] : []),
                    ];
                    resultLabel = 'ต้นทุนสินค้าที่ขายรวม (Total COGS)';
                  }

                  return (
                    <div className="space-y-4">
                      {/* Flex/Wrap Equation Elements */}
                      <div className="flex flex-wrap items-center gap-2">
                        {formulaItems.map((item, index) => (
                          <React.Fragment key={index}>
                            {index > 0 && (
                              <div className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-mono font-bold text-[9px] text-neutral-400 select-none shrink-0">
                                +
                              </div>
                            )}
                            <div className="p-2 px-2.5 border border-white/5 bg-neutral-900/90 hover:border-white/15 hover:bg-neutral-900 transition-all rounded-lg text-center min-w-[85px] max-w-[120px] shrink-0">
                              <span className="block text-[8px] text-neutral-500 font-sans font-bold uppercase tracking-wider mb-1 truncate" title={item.label}>
                                {item.label}
                              </span>
                              <span className={`block text-[11px] font-black font-mono ${item.color}`}>
                                ฿{item.value.toFixed(2)}
                              </span>
                            </div>
                          </React.Fragment>
                        ))}

                        {/* Equals block */}
                        <div className="w-5 h-5 rounded-full bg-[#FF3E00]/10 border border-[#FF3E00]/20 flex items-center justify-center font-mono font-bold text-[9px] text-[#FF3E00] select-none shrink-0">
                          =
                        </div>

                        {/* Grand Total result block (Highlighted in Golden Yellow) */}
                        <div className="p-2.5 px-3.5 border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-600/5 hover:border-amber-500/40 transition-all rounded-lg text-center min-w-[110px] shadow-sm shadow-amber-500/5 shrink-0">
                          <span className="block text-[7.5px] text-amber-500 font-sans font-black uppercase tracking-wider mb-1">
                            {resultLabel}
                          </span>
                          <span className="block text-xs font-black font-mono text-amber-400">
                            ฿{totalCogs.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Decoupled, beautifully padded notes */}
                      <div className="pt-2 border-t border-white/5 mt-1">
                        <p className="text-[8.5px] text-neutral-500 leading-normal font-sans pl-1 border-l-2 border-[#FF3E00]/30">
                          {selectedModel === 'trading' && "* อิงตามสูตรบัญชีมาตรฐาน: ต้นทุนขาย = มูลค่าสินค้าต้นงวด + ยอดซื้อสุทธิ - มูลค่าสินค้าปลายงวด (คำนวณถัวเฉลี่ยรายหน่วยจำหน่ายจริง)"}
                          {selectedModel === 'restaurant' && "* คำนวณครอบคลุมต้นทุนการผลิต: วัตถุดิบที่ใช้ไป + ค่าแรงทางตรง + ค่าใช้จ่ายโสหุ้ย และหักลบสินค้าคงเหลือปลายงวดเพื่อถอดสมการหาค่า COGS ร้านอาหาร"}
                          {selectedModel === 'service' && "* อิงเกณฑ์ธุรกิจบริการ: ต้นทุนบริการ = ค่าแรงพนักงานให้บริการโดยตรง + วัสดุสิ้นเปลืองที่สิ้นเปลืองไปจริงในการจัดเตรียมอาหาร"}
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Slider & Input Config Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Column 1: Pricing and labor */}
                <div className="space-y-3 bg-neutral-950/40 p-3 border border-white/5">
                  <h5 className="text-[9px] font-black text-neutral-400 font-mono uppercase tracking-widest border-b border-white/5 pb-1">
                    PRICING & OPERATION / ราคาและต้นทุนปฏิบัติการ
                  </h5>
                  
                  {/* Target Selling Price */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-neutral-400 font-bold">ราคาขายตั้งเป้า (ต่อจาน) *</span>
                      <span className="text-[#FF3E00] font-bold">สัดส่วนฟู้ดคอสต์ {foodCostPercent.toFixed(1)}%</span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-neutral-500 font-mono">฿</span>
                      <input
                        type="number"
                        min={1}
                        value={targetPrice}
                        onChange={(e) => setTargetPrice(parseFloat(e.target.value) || 0)}
                        className="w-full h-8 pl-6 pr-3 bg-[#070707] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                      />
                    </div>
                  </div>

                  {/* Direct Labor Cost - Hidden if Trading */}
                  {selectedModel !== 'trading' && (() => {
                    const s_chef_pct = maxSliderVal > 0 ? (laborCost / maxSliderVal) * 100 : 0;
                    const t_chef_pct = targetPrice > 0 ? (laborCost / targetPrice) * 100 : 0;
                    return (
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-mono">
                          <span className="text-neutral-400 font-bold">
                            {selectedModel === 'service' ? 'ค่าแรงพนักงานให้บริการ direct labor *' : 'ค่าแรงทางตรงเชฟ/พนักงานครัว *'}
                          </span>
                          <span className="text-amber-400 font-bold">
                            ฿{laborCost.toFixed(2)} ({s_chef_pct.toFixed(0)}% ย่อย / {t_chef_pct.toFixed(1)}% ขายรวม)
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0.1, maxSliderVal)}
                          step={0.01}
                          value={laborCost}
                          onChange={(e) => setLaborCost(parseFloat(e.target.value) || 0)}
                          className="w-full h-1.5 bg-neutral-900 appearance-none cursor-pointer accent-[#FF3E00]"
                        />
                      </div>
                    );
                  })()}

                  {/* Direct Overhead Cost - Restaurant only */}
                  {selectedModel === 'restaurant' && (() => {
                    const s_gas_pct = maxSliderVal > 0 ? (overheadCost / maxSliderVal) * 100 : 0;
                    const t_gas_pct = targetPrice > 0 ? (overheadCost / targetPrice) * 100 : 0;
                    return (
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-mono">
                          <span className="text-neutral-400 font-bold">ค่าแก๊ส / ค่าโสหุ้ยน้ำไฟผลิตครัว *</span>
                          <span className="text-amber-400 font-bold">
                            ฿{overheadCost.toFixed(2)} ({s_gas_pct.toFixed(0)}% ย่อย / {t_gas_pct.toFixed(1)}% ขายรวม)
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0.1, maxSliderVal)}
                          step={0.01}
                          value={overheadCost}
                          onChange={(e) => setOverheadCost(parseFloat(e.target.value) || 0)}
                          className="w-full h-1.5 bg-neutral-900 appearance-none cursor-pointer accent-[#FF3E00]"
                        />
                      </div>
                    );
                  })()}

                  {/* Owner Sourced Labor - Restaurant only */}
                  {selectedModel === 'restaurant' && (() => {
                    const s_owner_pct = maxSliderVal > 0 ? (ownerLaborCost / maxSliderVal) * 100 : 0;
                    const t_owner_pct = targetPrice > 0 ? (ownerLaborCost / targetPrice) * 100 : 0;
                    return (
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-mono">
                          <span className="text-neutral-400 font-bold">ค่าแรงของตัวคุณเอง (มักมองข้าม) *</span>
                          <span className="text-amber-400 font-bold">
                            ฿{ownerLaborCost.toFixed(2)} ({s_owner_pct.toFixed(0)}% ย่อย / {t_owner_pct.toFixed(1)}% ขายรวม)
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={Math.max(0.1, maxSliderVal)}
                          step={0.01}
                          value={ownerLaborCost}
                          onChange={(e) => setOwnerLaborCost(parseFloat(e.target.value) || 0)}
                          className="w-full h-1.5 bg-neutral-900 appearance-none cursor-pointer accent-[#FF3E00]"
                        />
                      </div>
                    );
                  })()}
                </div>

                {/* Column 2: Hidden Costs & Channels */}
                <div className="space-y-3 bg-neutral-950/40 p-3 border border-white/5">
                  <h5 className="text-[9px] font-black text-neutral-400 font-mono uppercase tracking-widest border-b border-white/5 pb-1">
                    HIDDEN OPERATIONAL COSTS / ต้นทุนแฝงและการตลาด
                  </h5>

                  {/* Packaging cost */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-neutral-400 font-bold">ค่าบรรจุภัณฑ์กล่อง/ช้อนส้อม (ต่อชุด)</span>
                      <span className="text-neutral-500">฿{packagingCost}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={1}
                      value={packagingCost}
                      onChange={(e) => setPackagingCost(parseInt(e.target.value) || 0)}
                      className="w-full h-1.5 bg-neutral-900 appearance-none cursor-pointer accent-[#FF3E00]"
                    />
                  </div>

                  {/* Transportation cost */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-neutral-400 font-bold">ค่าน้ำมันเฉลี่ย/ค่าขนส่งไปซื้อวัตถุดิบ</span>
                      <span className="text-neutral-500">฿{sourcingCost}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={1}
                      value={sourcingCost}
                      onChange={(e) => setSourcingCost(parseInt(e.target.value) || 0)}
                      className="w-full h-1.5 bg-neutral-900 appearance-none cursor-pointer accent-[#FF3E00]"
                    />
                  </div>

                  {/* Delivery GP Fee Surcharge Toggle */}
                  <div className="p-2 border border-white/5 bg-neutral-950 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] font-bold text-neutral-300 font-mono flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isDeliveryGpEnabled}
                          onChange={(e) => setIsDeliveryGpEnabled(e.target.checked)}
                          className="rounded-none border-white/10 bg-black text-[#FF3E00] focus:ring-0"
                        />
                        ขายผ่านแอปเดลิเวอรี่ (หักค่า GP %)*
                      </label>
                      <span className="text-[9px] font-mono text-neutral-400">
                        {isDeliveryGpEnabled ? `หัก ฿${gpFee.toFixed(1)}` : 'ปิดใช้งาน'}
                      </span>
                    </div>
                    {isDeliveryGpEnabled && (
                      <div className="flex items-center gap-2">
                        <span className="text-[8px] text-neutral-500 font-mono">ระบุเปอร์เซ็นต์ GP:</span>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          value={deliveryGpPercent}
                          onChange={(e) => setDeliveryGpPercent(parseInt(e.target.value) || 0)}
                          className="w-16 h-6 px-1.5 bg-[#050505] border border-white/10 text-[10px] text-white font-mono text-center focus:outline-hidden"
                        />
                        <span className="text-[8px] text-neutral-500 font-mono">%</span>
                      </div>
                    )}
                  </div>

                  {/* Credit card Transaction Surcharge Toggle */}
                  <div className="p-2 border border-white/5 bg-neutral-950 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[9px] font-bold text-neutral-300 font-mono flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isTransactionFeeEnabled}
                          onChange={(e) => setIsTransactionFeeEnabled(e.target.checked)}
                          className="rounded-none border-white/10 bg-black text-[#FF3E00] focus:ring-0"
                        />
                        รับบัตรเครดิต/สแกนจ่ายมีค่าธรรมเนียม*
                      </label>
                      <span className="text-[9px] font-mono text-neutral-400">
                        {isTransactionFeeEnabled ? `หัก ฿${transactionFee.toFixed(1)}` : 'ปิดใช้งาน'}
                      </span>
                    </div>
                    {isTransactionFeeEnabled && (
                      <div className="flex items-center gap-2">
                        <span className="text-[8px] text-neutral-500 font-mono">ค่าธรรมเนียมธุรกรรม:</span>
                        <input
                          type="number"
                          min={0.1}
                          max={10}
                          step={0.1}
                          value={transactionFeePercent}
                          onChange={(e) => setTransactionFeePercent(parseFloat(e.target.value) || 0)}
                          className="w-16 h-6 px-1.5 bg-[#050505] border border-white/10 text-[10px] text-white font-mono text-center focus:outline-hidden"
                        />
                        <span className="text-[8px] text-neutral-500 font-mono">%</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Financial Dashboard Summary */}
              <div className="bg-neutral-950 border border-white/10 p-4">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center divide-y md:divide-y-0 md:divide-x divide-white/5">
                  <div className="p-1">
                    <span className="text-[8px] text-neutral-500 font-mono block uppercase">ราคาขายตั้งเป้า</span>
                    <span className="text-sm font-black font-mono text-white">฿{targetPrice.toLocaleString()}</span>
                  </div>
                  <div className="p-1">
                    <span className="text-[8px] text-neutral-500 font-mono block uppercase text-amber-500">ต้นทุนขายรวม (COGS)</span>
                    <span className="text-sm font-black font-mono text-amber-500">฿{totalCogs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="p-1">
                    <span className="text-[8px] text-neutral-500 font-mono block uppercase text-emerald-400">กำไรสุทธิต่อที่</span>
                    <span className={`text-sm font-black font-mono ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                      {netProfit >= 0 ? '+' : ''}฿{netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="p-1">
                    <span className="text-[8px] text-neutral-500 font-mono block uppercase text-cyan-400">สัดส่วนวัตถุดิบ</span>
                    <span className="text-sm font-black font-mono text-cyan-400">{foodCostPercent.toFixed(1)}%</span>
                  </div>
                  <div className="p-1 col-span-2 md:col-span-1">
                    <span className="text-[8px] text-neutral-500 font-mono block uppercase">อัตรากำไรสุทธิ</span>
                    <span className={`text-sm font-black font-mono ${profitMarginPercent >= 20 ? 'text-emerald-400' : profitMarginPercent > 0 ? 'text-amber-500' : 'text-rose-500'}`}>
                      {profitMarginPercent.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Proportional Cost stacked progress bar */}
                <div className="mt-4 pt-4 border-t border-white/5 text-left">
                  <span className="text-[8px] text-neutral-500 font-mono block uppercase mb-1.5">
                    PROPORTIONAL COST BREAKDOWN BAR // สัดส่วนต้นทุนและกำไรต่อหน่วย
                  </span>
                  <div className="w-full h-3 bg-neutral-900 flex overflow-hidden">
                    {/* Raw materials */}
                    <div 
                      style={{ width: `${Math.max(0, Math.min(100, (rawCost / targetPrice) * 100))}%` }} 
                      className="h-full bg-cyan-600 cursor-help"
                      title={`วัตถุดิบดิบ: ${foodCostPercent.toFixed(1)}%`}
                    />
                    {/* Operational Costs (Labor + Overhead + Sourcing + Packaging) */}
                    <div 
                      style={{ 
                        width: `${Math.max(0, Math.min(100, ((totalCogs - rawCost - gpFee - transactionFee) / targetPrice) * 100))}%` 
                      }} 
                      className="h-full bg-amber-600 cursor-help"
                      title={`ต้นทุนปฏิบัติการ & โครงสร้างแฝง: ${((totalCogs - rawCost - gpFee - transactionFee) / targetPrice * 100).toFixed(1)}%`}
                    />
                    {/* Fees & GP */}
                    <div 
                      style={{ width: `${Math.max(0, Math.min(100, ((gpFee + transactionFee) / targetPrice) * 100))}%` }} 
                      className="h-full bg-indigo-700 cursor-help"
                      title={`ค่าธรรมเนียมธุรกรรมและ GP: ${(((gpFee + transactionFee) / targetPrice) * 100).toFixed(1)}%`}
                    />
                    {/* Profit */}
                    {netProfit > 0 && (
                      <div 
                        style={{ width: `${Math.max(0, Math.min(100, profitMarginPercent))}%` }} 
                        className="h-full bg-emerald-500 cursor-help"
                        title={`กำไรสุทธิ: ${profitMarginPercent.toFixed(1)}%`}
                      />
                    )}
                  </div>
                  {/* Legend labels */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[8px] font-mono text-neutral-500">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-cyan-600 block" /> วัตถุดิบ (฿{rawCost.toFixed(1)})
                    </span>
                    {selectedModel !== 'trading' && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-amber-600 block" /> ค่าแรงเชฟ & ค่าครัว (฿{(laborCost + overheadCost + ownerLaborCost).toFixed(1)})
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-amber-600/60 block" /> บรรจุภัณฑ์ & จัดส่ง (฿{(packagingCost + sourcingCost).toFixed(1)})
                    </span>
                    {(isDeliveryGpEnabled || isTransactionFeeEnabled) && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-indigo-700 block" /> ค่าแอป GP / บัตร (฿{(gpFee + transactionFee).toFixed(1)})
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-emerald-500 block" /> กำไรสุทธิ (฿{netProfit.toFixed(1)})
                    </span>
                  </div>
                </div>
              </div>

              {/* AI Expert recommendation advice container */}
              <div className={`p-4 border text-left text-xs font-sans relative ${
                aiFeedback.status === 'critical' 
                  ? 'border-rose-900 bg-rose-950/20 text-rose-200' 
                  : aiFeedback.status === 'warning' 
                    ? 'border-amber-700 bg-amber-950/20 text-amber-200' 
                    : aiFeedback.status === 'premium'
                      ? 'border-cyan-900 bg-cyan-950/20 text-cyan-200'
                      : 'border-emerald-900 bg-emerald-950/20 text-emerald-200'
              }`}>
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5">
                    <Sparkles className={`w-4 h-4 shrink-0 ${
                      aiFeedback.status === 'critical' ? 'text-rose-400' : aiFeedback.status === 'warning' ? 'text-amber-400' : 'text-emerald-400'
                    }`} />
                  </div>
                  <div>
                    <div className="leading-relaxed whitespace-pre-line font-medium text-[11px]">
                      {aiFeedback.advice}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Ingredients table / checklist */}
            <div className="bg-[#0D0D0D] border border-white/5 p-5">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-3 border-b border-white/5 mb-4">
                <h4 className="text-xs font-bold tracking-tight uppercase font-mono text-neutral-300">
                  INGREDIENTS BREAKDOWN // รายละเอียดวัตถุดิบและต้นทุน
                </h4>

                <div className="flex items-center gap-1.5 self-stretch md:self-auto">
                  <button
                    onClick={handleOrderIngredients}
                    className="flex-1 md:flex-none px-4 py-2 bg-[#FF3E00] hover:bg-[#E03600] text-white text-[10px] font-mono font-bold flex items-center justify-center gap-1 cursor-pointer border border-transparent"
                  >
                    ORDER ALL INGREDIENTS // สั่งซื้อวัตถุดิบทั้งหมด
                  </button>
                </div>
              </div>

              <div className="divide-y divide-white/5">
                {activeRecipeCostAnalysis.items.map(ing => (
                  <div key={ing.sku} className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{ing.name}</span>
                        <span className="font-mono text-[9px] text-neutral-400 font-bold bg-neutral-900 px-1 border border-white/5">
                          {ing.sku}
                        </span>
                      </div>
                      <p className="text-[9px] text-neutral-500 font-mono mt-1">
                        ซัพพลายเออร์ที่ถูกสุด: <span className="text-neutral-400 font-bold">{ing.supplierName || 'ไม่มีคู่ค้าในระบบ'}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6 text-right">
                      <div className="font-mono text-right">
                        <div className="text-[11px] text-neutral-400">
                          ปริมาณที่ต้องใช้: <span className="text-white font-bold">{ing.quantity} {ing.unit}</span>
                        </div>
                        {ing.conversionNote && (
                          <div className="text-[9px] text-amber-500 font-bold mt-0.5">
                            {ing.conversionNote} ({ing.convertedQty.toLocaleString(undefined, { maximumFractionDigits: 4 })} {ing.supplierUnit})
                          </div>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-neutral-500 font-mono block">ต้นทุนรวมส่วนนี้</span>
                        <span className="text-xs font-bold font-mono text-[#FF3E00]">
                          ฿{ing.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
            <div className="bg-[#111827] border border-dashed border-[#dfb15b]/20 p-8 rounded-2xl shadow-xl flex flex-col items-center justify-center min-h-[600px] text-center text-slate-400 font-mono text-xs relative overflow-hidden">
              <div className="absolute top-0 left-0 w-8 h-8 bg-[#dfb15b]/5 border-b border-r border-[#dfb15b]/10 rounded-br-lg pointer-events-none" />
              <div className="p-4 bg-[#dfb15b]/5 rounded-full border border-[#dfb15b]/20 mb-4 animate-pulse">
                <BookOpen className="w-8 h-8 text-[#dfb15b]/60" />
              </div>
              <span className="text-[#dfb15b] font-bold uppercase tracking-widest block mb-2">PAGE 02 // COGS LEDGER</span>
              <p className="text-slate-500 text-[11px] max-w-xs leading-relaxed">
                กรุณาเลือกหรือสร้างสูตรอาหารจากสารบัญซ้ายมือ เพื่อเปิดหน้ากระดาษวิเคราะห์ต้นทุนการซื้อและการประเมินกำไร
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Form Modal for Add/Edit Recipe */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-[#0A0A0A] border border-white/10 w-full max-w-xl p-6 relative flex flex-col max-h-[90vh]">
            <button 
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-white/5 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold tracking-tight uppercase font-mono text-[#FF3E00] mb-4 text-left">
              {formMode === 'add' ? 'ADD NEW RECIPE // เพิ่มสูตรอาหารใหม่' : 'EDIT RECIPE // แก้ไขข้อมูลสูตรอาหาร'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto flex-1 pr-1 text-left">
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-4 space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">รหัสสูตร (Recipe ID) *</label>
                  <input
                    type="text"
                    required
                    value={customRecipeId}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setCustomRecipeId(val);
                    }}
                    placeholder="เช่น RCP-01"
                    className={`w-full h-9 px-3 bg-[#0F0F0F] border text-xs text-white font-mono focus:outline-hidden ${isIdDuplicate ? 'border-red-500 focus:border-red-500 text-red-400' : 'border-white/10 focus:border-[#FF3E00]'}`}
                  />
                  {isIdDuplicate && (
                    <span className="text-[8px] text-red-500 font-mono block mt-1 leading-normal">
                      ⚠️ รหัสสูตรอาหารนี้ถูกใช้งานไปแล้ว
                    </span>
                  )}
                </div>

                <div className="col-span-5 space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">ชื่อสูตรอาหาร *</label>
                  <input
                    type="text"
                    required
                    value={recipeName}
                    onChange={(e) => setRecipeName(e.target.value)}
                    placeholder="เช่น ต้มยำกุ้งแม่น้ำดั้งเดิม"
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>

                <div className="col-span-3 space-y-1">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">จำนวนที่เสิร์ฟ *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={portions}
                    onChange={(e) => setPortions(parseInt(e.target.value) || 1)}
                    className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-[9px] font-bold text-neutral-400 font-mono">หมวดหมู่อาหาร *</label>
                  <button
                    type="button"
                    onClick={() => setIsCategoryManagerOpen(true)}
                    className="text-[9px] text-[#dfb15b] hover:underline flex items-center gap-1 font-mono font-bold cursor-pointer uppercase"
                  >
                    [ MANAGE CATEGORIES // จัดการหมวดหมู่ ]
                  </button>
                </div>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-9 px-3 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#FF3E00] cursor-pointer"
                >
                  {category && !foodCategories.some(c => c.nameTh === category) && (
                    <option value={category} className="bg-[#0A0A0A]">{category} (หมวดหมู่ดั้งเดิม)</option>
                  )}
                  {foodCategories.map((cat) => (
                    <option key={cat.id} value={cat.nameTh} className="bg-[#0A0A0A]">
                      {cat.nameTh} // {cat.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic ingredients list form rows */}
              <div className="space-y-2">
                <div className="flex justify-between items-center pb-1 border-b border-white/5">
                  <div className="text-left">
                    <label className="text-[9px] font-bold text-neutral-400 font-mono block">INGREDIENTS LIST // รายการส่วนผสมที่ต้องการ</label>
                    <span className="text-[8px] text-amber-500 font-mono block mt-0.5">
                      💡 รองรับปริมาณขนาดเล็ก (เช่น 0.5 กรัม, 1 กรัม, 5 กรัม) ระบบจะคำนวณแปลงหน่วย กรัม-&gt;กก. หรือ มล.-&gt;ลิตร ให้แบบเรียลไทม์!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddIngRow}
                    className="px-2 py-0.5 bg-white text-black hover:bg-[#FF3E00] hover:text-white text-[8px] font-mono font-black uppercase flex items-center gap-1 cursor-pointer"
                  >
                    ADD ROW // เพิ่มวัตถุดิบ <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="space-y-2 max-h-[30vh] overflow-y-auto pr-1">
                  {ingFormList.map((ing, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                      {/* SKU input with autocomplete hint if typed */}
                      <div className="col-span-3">
                        <label className="block text-[8px] text-neutral-500 font-mono mb-0.5">SKU *</label>
                        <input
                          type="text"
                          required
                          value={ing.sku}
                          list="supplier-skus-datalist"
                          onChange={(e) => handleIngChange(idx, 'sku', e.target.value)}
                          placeholder="SKU-VG-01"
                          className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-[10px] text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                        />
                      </div>

                      {/* Name field */}
                      <div className="col-span-4">
                        <label className="block text-[8px] text-neutral-500 font-mono mb-0.5">ชื่อส่วนผสม *</label>
                        <input
                          type="text"
                          required
                          value={ing.name}
                          onChange={(e) => handleIngChange(idx, 'name', e.target.value)}
                          placeholder="กะหล่ำปลี"
                          className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-[10px] text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                        />
                      </div>

                      {/* Quantity field */}
                      <div className="col-span-2">
                        <label className="block text-[8px] text-neutral-500 font-mono mb-0.5">ปริมาณ *</label>
                        <input
                          type="text"
                          required
                          placeholder="เช่น 100"
                          value={ing.quantity}
                          onChange={(e) => handleIngChange(idx, 'quantity', e.target.value)}
                          className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-[10px] text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                        />
                      </div>

                      {/* Unit field */}
                      <div className="col-span-2">
                        <label className="block text-[8px] text-neutral-500 font-mono mb-0.5">หน่วยนับ *</label>
                        <input
                          type="text"
                          required
                          value={ing.unit}
                          onChange={(e) => handleIngChange(idx, 'unit', e.target.value)}
                          placeholder="กรัม"
                          className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-[10px] text-white font-mono focus:outline-hidden focus:border-[#FF3E00]"
                        />
                      </div>

                      {/* Remove row button */}
                      <div className="col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveIngRow(idx)}
                          className="p-1.5 bg-neutral-900 hover:bg-rose-950 hover:text-rose-400 text-neutral-500 border border-white/5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Datalist for autocomplete */}
              <datalist id="supplier-skus-datalist">
                {allSupplierSkus.map(s => (
                  <option key={s.sku} value={s.sku}>
                    {s.name} ({s.supplier}) - {s.unit}
                  </option>
                ))}
              </datalist>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-3 h-8 bg-neutral-900 border border-white/10 text-[10px] text-neutral-400 font-mono hover:text-white cursor-pointer"
                >
                  CANCEL // ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 h-8 bg-[#FF3E00] text-white text-[10px] font-mono font-bold hover:bg-[#E03600] cursor-pointer flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> SAVE // บันทึกสูตรอาหาร
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCategoryManagerOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/85 backdrop-blur-xs p-4">
          <div className="bg-[#111827] border border-[#dfb15b]/30 w-full max-w-md rounded-xl shadow-2xl p-6 relative flex flex-col text-left">
            {/* Close button */}
            <button
              onClick={() => {
                setIsCategoryManagerOpen(false);
                setEditingCatId(null);
                setNewCatNameTh('');
                setNewCatNameEn('');
              }}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-sm font-bold tracking-tight uppercase font-mono text-[#dfb15b] mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#dfb15b]"></span>
              MANAGE CATEGORIES // จัดการหมวดหมู่อาหาร
            </h3>

            {/* Add Category Form */}
            <div className="bg-neutral-900/60 p-3 rounded-lg border border-white/5 mb-4">
              <span className="text-[10px] font-bold text-neutral-400 font-mono block mb-2">
                {editingCatId ? 'EDIT CATEGORY // แก้ไขหมวดหมู่' : 'ADD NEW CATEGORY // เพิ่มหมวดหมู่ใหม่'}
              </span>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="block text-[8px] text-neutral-400 font-mono mb-1">ชื่อหมวดหมู่ (ภาษาไทย)</label>
                  <input
                    type="text"
                    value={editingCatId ? editingCatNameTh : newCatNameTh}
                    onChange={(e) => editingCatId ? setEditingCatNameTh(e.target.value) : setNewCatNameTh(e.target.value)}
                    placeholder="เช่น ของว่าง"
                    className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#dfb15b]"
                  />
                </div>
                <div>
                  <label className="block text-[8px] text-neutral-400 font-mono mb-1">ชื่อหมวดหมู่ (English)</label>
                  <input
                    type="text"
                    value={editingCatId ? editingCatNameEn : newCatNameEn}
                    onChange={(e) => editingCatId ? setEditingCatNameEn(e.target.value) : setNewCatNameEn(e.target.value)}
                    placeholder="เช่น Snacks"
                    className="w-full h-8 px-2 bg-[#0F0F0F] border border-white/10 text-xs text-white font-mono focus:outline-hidden focus:border-[#dfb15b]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(null);
                      setEditingCatNameTh('');
                      setEditingCatNameEn('');
                    }}
                    className="px-2 h-7 bg-neutral-950 border border-white/5 text-[9px] font-mono text-neutral-400 hover:text-white cursor-pointer"
                  >
                    CANCEL // ยกเลิก
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const th = editingCatId ? editingCatNameTh : newCatNameTh;
                    const en = editingCatId ? editingCatNameEn : newCatNameEn;
                    if (!th.trim() || !en.trim()) {
                      showAlert('กรุณากรอกชื่อหมวดหมู่ทั้งภาษาไทยและภาษาอังกฤษ', 'กรอกข้อมูลไม่ครบถ้วน');
                      return;
                    }
                    if (editingCatId) {
                      updateFoodCategory(editingCatId, th, en);
                      setEditingCatId(null);
                      setEditingCatNameTh('');
                      setEditingCatNameEn('');
                      showAlert('แก้ไขข้อมูลหมวดหมู่สำเร็จเรียบร้อย', 'SUCCESS // บันทึกสำเร็จ');
                    } else {
                      addFoodCategory(th, en);
                      setNewCatNameTh('');
                      setNewCatNameEn('');
                      showAlert('เพิ่มหมวดหมู่ใหม่สำเร็จเรียบร้อย', 'SUCCESS // บันทึกสำเร็จ');
                    }
                  }}
                  className="px-3 h-7 bg-[#dfb15b] text-black font-bold text-[9px] font-mono hover:bg-[#c5993f] cursor-pointer flex items-center gap-1 rounded"
                >
                  <Check className="w-3 h-3" /> {editingCatId ? 'SAVE CHANGE // บันทึก' : 'ADD CATEGORY // เพิ่ม'}
                </button>
              </div>
            </div>

            {/* Categories List */}
            <span className="text-[10px] font-bold text-neutral-400 font-mono block mb-2">
              CURRENT CATEGORIES // รายชื่อหมวดหมู่ปัจจุบัน ({foodCategories.length})
            </span>
            <div className="max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
              {foodCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex justify-between items-center bg-neutral-900 border border-white/5 px-3 py-1.5 rounded-lg group"
                >
                  <div className="text-left">
                    <span className="text-xs text-white font-semibold font-sans block">{cat.nameTh}</span>
                    <span className="text-[9px] text-neutral-400 font-mono block">{cat.nameEn}</span>
                  </div>
                  <div className="flex gap-1">
                    {/* Edit button */}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setEditingCatNameTh(cat.nameTh);
                        setEditingCatNameEn(cat.nameEn);
                      }}
                      className="p-1.5 bg-neutral-950 hover:bg-amber-950 hover:text-amber-400 text-neutral-500 border border-white/5 transition-colors cursor-pointer rounded"
                      title="แก้ไข"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => {
                        showConfirm(
                          `คุณแน่ใจหรือไม่ว่าต้องการลบหมวดหมู่ "${cat.nameTh} // ${cat.nameEn}"?\nสูตรอาหารทั้งหมดที่เคยใช้หมวดหมู่นี้จะยังคงเก็บค่าดั้งเดิมไว้ แต่อาจจะไม่แสดงในตัวเลือกการกรองข้อมูล`,
                          () => {
                            deleteFoodCategory(cat.id);
                            // If the deleted category was currently selected, reset it
                            if (category === cat.nameTh) {
                              setCategory(foodCategories.find(c => c.id !== cat.id)?.nameTh || '');
                            }
                            showAlert(`ลบหมวดหมู่ "${cat.nameTh}" สำเร็จเรียบร้อย`, 'SUCCESS // ลบสำเร็จ');
                          }
                        );
                      }}
                      className="p-1.5 bg-neutral-950 hover:bg-rose-950 hover:text-rose-400 text-neutral-500 border border-white/5 transition-colors cursor-pointer rounded"
                      title="ลบ"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
