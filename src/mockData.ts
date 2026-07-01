import { Supplier, InventoryItem, Recipe, TeamMember, Order, FoodCategory } from './types';

export const initialSuppliers: Supplier[] = [
  {
    id: 'sup_1',
    name: 'ร้านตลาดสดผัก (เจ๊พร)',
    contact: 'คุณพรจิตร',
    phone: '085-555-0123',
    minOrder: 800,
    email: 'vegetables.pore@example.com',
    items: [
      { id: 'item_1', sku: 'SKU-VG-01', name: 'กะหล่ำปลีออร์แกนิก', price: 35.0, unit: 'กรัม', quantity: 1000 },
      { id: 'item_2', sku: 'SKU-VG-02', name: 'มะเขือเทศท้อ', price: 45.0, unit: 'กรัม', quantity: 1000 },
      { id: 'item_3', sku: 'SKU-VG-03', name: 'มะนาวแป้นสายน้ำผึ้ง', price: 3.5, unit: 'กรัม', quantity: 50 },
      { id: 'item_4', sku: 'SKU-VG-04', name: 'พริกขี้หนูสวนสวนจิตร', price: 120.0, unit: 'กรัม', quantity: 200 },
      { id: 'item_5', sku: 'SKU-VG-05', name: 'กระเทียมไทยแกะกลีบ', price: 90.0, unit: 'กรัม', quantity: 500 },
      { id: 'item_6', sku: 'SKU-VG-06', name: 'กะเพราใบใหญ่แดง', price: 40.0, unit: 'กรัม', quantity: 500 },
      { id: 'item_7', sku: 'SKU-VG-07', name: 'หัวหอมแดงศรีสะเกษ', price: 75.0, unit: 'กรัม', quantity: 500 }
    ]
  },
  {
    id: 'sup_2',
    name: 'โรงงานเครื่องปรุง A (เฮียชัย)',
    contact: 'คุณไพศาล',
    phone: '081-999-0456',
    minOrder: 500,
    email: 'seasoning.chai@example.com',
    items: [
      { id: 'item_11', sku: 'SKU-HL-01', name: 'น้ำมะนาวพรีเมียม', price: 120.0, unit: 'กรัม', quantity: 4000 },
      { id: 'item_12', sku: 'SKU-SN-09', name: 'น้ำตาลปี๊บอัมพวา', price: 85.0, unit: 'กรัม', quantity: 1000 },
      { id: 'item_13', sku: 'SKU-HL-02', name: 'น้ำปลาแท้ตราหน่อไม้', price: 38.0, unit: 'กรัม', quantity: 700 },
      { id: 'item_14', sku: 'SKU-HL-03', name: 'ซอสหอยนางรมตราแม่ครัว', price: 55.0, unit: 'กรัม', quantity: 4000 },
      { id: 'item_15', sku: 'SKU-HL-04', name: 'ซีอิ๊วขาวสูตร 1', price: 42.0, unit: 'กรัม', quantity: 700 }
    ]
  },
  {
    id: 'sup_3',
    name: 'สยามมีท พรีเมียมฟู้ดส์',
    contact: 'คุณอภิชาติ',
    phone: '089-888-0789',
    minOrder: 1500,
    email: 'siammeat.premium@example.com',
    items: [
      { id: 'item_21', sku: 'SKU-MT-01', name: 'เนื้อหมูบดติดมันเกรด A', price: 165.0, unit: 'กรัม', quantity: 1500 },
      { id: 'item_22', sku: 'SKU-MT-02', name: 'อกไก่สไลด์ไร้หนัง', price: 110.0, unit: 'กรัม', quantity: 1000 },
      { id: 'item_23', sku: 'SKU-MT-03', name: 'เนื้อริบอายโคขุนสไลด์', price: 450.0, unit: 'กรัม', quantity: 1000 }
    ]
  }
];

export const initialInventory: InventoryItem[] = [
  { id: 'inv_1', sku: 'SKU-VG-01', name: 'กะหล่ำปลีออร์แกนิก', category: 'ผักและผลไม้', currentStock: 8000, minStock: 15000, unit: 'กรัม', lastUpdated: '2026-06-29T18:00:00Z' },
  { id: 'inv_2', sku: 'SKU-VG-02', name: 'มะเขือเทศท้อ', category: 'ผักและผลไม้', currentStock: 5000, minStock: 12000, unit: 'กรัม', lastUpdated: '2026-06-29T18:00:00Z' },
  { id: 'inv_3', sku: 'SKU-VG-04', name: 'พริกขี้หนูสวนสวนจิตร', category: 'ผักและผลไม้', currentStock: 3000, minStock: 5000, unit: 'กรัม', lastUpdated: '2026-06-29T18:00:00Z' },
  { id: 'inv_4', sku: 'SKU-VG-06', name: 'กะเพราใบใหญ่แดง', category: 'ผักและผลไม้', currentStock: 2000, minStock: 6000, unit: 'กรัม', lastUpdated: '2026-06-29T18:00:00Z' },
  { id: 'inv_5', sku: 'SKU-HL-01', name: 'น้ำมะนาวพรีเมียม', category: 'เครื่องปรุงรส', currentStock: 16000, minStock: 12000, unit: 'กรัม', lastUpdated: '2026-06-29T15:00:00Z' },
  { id: 'inv_6', sku: 'SKU-HL-03', name: 'ซอสหอยนางรมตราแม่ครัว', category: 'เครื่องปรุงรส', currentStock: 4000, minStock: 8000, unit: 'กรัม', lastUpdated: '2026-06-29T15:00:00Z' },
  { id: 'inv_7', sku: 'SKU-MT-01', name: 'เนื้อหมูบดติดมันเกรด A', category: 'เนื้อสัตว์', currentStock: 25000, minStock: 20000, unit: 'กรัม', lastUpdated: '2026-06-30T02:00:00Z' },
  { id: 'inv_8', sku: 'SKU-MT-02', name: 'อกไก่สไลด์ไร้หนัง', category: 'เนื้อสัตว์', currentStock: 7000, minStock: 15000, unit: 'กรัม', lastUpdated: '2026-06-30T02:00:00Z' }
];

export const initialRecipes: Recipe[] = [
  {
    id: 'rec_1',
    name: 'ผัดกะเพราหมูสับดั้งเดิม',
    category: 'จานด่วน',
    portions: 10,
    ingredients: [
      { sku: 'SKU-MT-01', name: 'เนื้อหมูบดติดมันเกรด A', quantity: 1500, unit: 'กรัม' },
      { sku: 'SKU-VG-04', name: 'พริกขี้หนูสวนสวนจิตร', quantity: 200, unit: 'กรัม' },
      { sku: 'SKU-VG-05', name: 'กระเทียมไทยแกะกลีบ', quantity: 150, unit: 'กรัม' },
      { sku: 'SKU-VG-06', name: 'กะเพราใบใหญ่แดง', quantity: 500, unit: 'กรัม' },
      { sku: 'SKU-HL-03', name: 'ซอสหอยนางรมตราแม่ครัว', quantity: 400, unit: 'กรัม' }
    ]
  },
  {
    id: 'rec_2',
    name: 'แกงจืดกะหล่ำปลียัดไส้บะช่อ',
    category: 'ซุป/ต้ม',
    portions: 8,
    ingredients: [
      { sku: 'SKU-VG-01', name: 'กะหล่ำปลีออร์แกนิก', quantity: 2000, unit: 'กรัม' },
      { sku: 'SKU-MT-01', name: 'เนื้อหมูบดติดมันเกรด A', quantity: 1000, unit: 'กรัม' },
      { sku: 'SKU-VG-05', name: 'กระเทียมไทยแกะกลีบ', quantity: 100, unit: 'กรัม' },
      { sku: 'SKU-HL-02', name: 'น้ำปลาแท้ตราหน่อไม้', quantity: 140, unit: 'กรัม' }
    ]
  }
];

export const initialTeam: TeamMember[] = [
  { id: 'tm_1', name: 'สมชาย ใจดี', role: 'ผู้จัดการร้าน', phone: '089-111-2222', password: '1234' },
  { id: 'tm_2', name: 'เชฟสมศรี รักดี', role: 'หัวหน้าพ่อครัว', phone: '081-333-4444', password: '1234' },
  { id: 'tm_3', name: 'วิชัย พิพัฒน์', role: 'เจ้าหน้าที่ฝ่ายจัดซื้อ', phone: '085-777-8888', password: '1234' }
];

export const initialOrders: Order[] = [
  {
    id: 'PO-20260629-01',
    customerName: 'สมชาย ใจดี',
    phone: '089-111-2222',
    address: 'ร้านอาหารเพลินจิต สุขุมวิท 24 กรุงเทพฯ',
    items: [
      { id: 'item_1', sku: 'SKU-VG-01', name: 'กะหล่ำปลีออร์แกนิก', price: 35.0, quantity: 10000, supplier: 'ร้านตลาดสดผัก (เจ๊พร)', unit: 'กรัม' },
      { id: 'item_2', sku: 'SKU-VG-02', name: 'มะเขือเทศท้อ', price: 45.0, quantity: 10000, supplier: 'ร้านตลาดสดผัก (เจ๊พร)', unit: 'กรัม' }
    ],
    subtotal: 800.0,
    shippingCost: 50.0,
    taxAmount: 56.0,
    grandTotal: 906.0,
    status: 'received',
    createdAt: '2026-06-29T10:00:00Z',
    receivedAt: '2026-06-29T16:30:00Z',
    signatureName: 'เชฟสมศรี รักดี'
  }
];

export const initialFoodCategories: FoodCategory[] = [
  { id: 'cat_1', nameTh: 'จานหลัก', nameEn: 'Main Dish' },
  { id: 'cat_2', nameTh: 'จานด่วน', nameEn: 'Quick Meal' },
  { id: 'cat_3', nameTh: 'ซุป/ต้ม', nameEn: 'Soup & Stew' },
  { id: 'cat_4', nameTh: 'ทานเล่น', nameEn: 'Appetizer & Snack' },
  { id: 'cat_5', nameTh: 'เครื่องดื่ม', nameEn: 'Beverages' },
  { id: 'cat_6', nameTh: 'ของหวาน', nameEn: 'Desserts' },
  { id: 'cat_7', nameTh: 'เบเกอรี่', nameEn: 'Bakery' }
];

