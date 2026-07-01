export interface SuppliedItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  unit: string;
  quantity: number; // Catalog / Lead pack quantity
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  phone: string;
  items: SuppliedItem[];
  minOrder?: number;
  email?: string;
}

export interface CartItem {
  id: string;
  sku: string;
  name: string;
  price: number;
  quantity: number; // Order quantity
  supplier: string;
  unit: string;
}

export interface Order {
  id: string;
  customerName: string; // Recipient Name
  phone: string;
  address?: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  grandTotal: number;
  status: 'pending' | 'received' | 'cancelled';
  createdAt: string;
  receivedAt?: string;
  signatureName?: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  unit: string;
  lastUpdated: string;
}

export interface RecipeIngredient {
  sku: string;
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  name: string;
  category: string;
  portions: number;
  ingredients: RecipeIngredient[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  password?: string;
}

export interface FoodCategory {
  id: string;
  nameTh: string;
  nameEn: string;
}

