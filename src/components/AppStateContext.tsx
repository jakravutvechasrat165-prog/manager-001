import React, { createContext, useContext, useState, useEffect } from 'react';
import { Supplier, InventoryItem, Recipe, TeamMember, Order, CartItem, SuppliedItem, FoodCategory } from '../types';
import { initialSuppliers, initialInventory, initialRecipes, initialTeam, initialOrders, initialFoodCategories } from '../mockData';

interface AppStateContextType {
  suppliers: Supplier[];
  inventory: InventoryItem[];
  recipes: Recipe[];
  teamMembers: TeamMember[];
  orders: Order[];
  cart: CartItem[];
  activeTab: string;
  currentUserId: string;
  isAuthenticated: boolean;

  // Setters
  setActiveTab: (tab: string) => void;
  setCurrentUserId: (id: string) => void;
  setIsAuthenticated: (auth: boolean) => void;
  login: (id: string, password: string) => boolean;
  logout: () => void;

  // Cart operations
  addToCart: (items: Array<{ sku: string; name: string; price: number; qtyNeeded: number; supplier?: string; unit?: string }>) => void;
  removeCartItem: (id: string) => void;
  clearCart: () => void;
  updateCartItemQty: (id: string, qty: number) => void;

  // Order operations
  completeOrder: (details: { customerName: string; phone: string; address?: string; shippingCost?: number }) => void;
  cancelOrder: (orderId: string) => void;
  confirmReceiveOrder: (orderId: string) => void;

  // Supplier CRUD
  addSupplier: (name: string, contact: string, phone: string, minOrder?: number, email?: string) => void;
  updateSupplier: (id: string, updatedFields: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  addSuppliedItem: (supplierId: string, sku: string, name: string, price: number, unit: string, quantity: number) => void;
  addSuppliedItems: (supplierId: string, items: Array<{ sku: string; name: string; price: number; unit: string; quantity: number }>) => void;
  updateSuppliedItem: (supplierId: string, itemId: string, updatedFields: Partial<SuppliedItem>) => void;
  deleteSuppliedItem: (supplierId: string, itemId: string) => void;

  // Recipe CRUD
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, updatedRecipe: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;

  // Inventory operations
  adjustStock: (id: string, quantity: number) => void;
  addInventoryItem: (sku: string, name: string, category: string, currentStock: number, minStock: number, unit: string) => void;
  updateInventoryItem: (id: string, updatedFields: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;

  // Team CRUD
  addTeamMember: (name: string, role: string, phone: string, password?: string) => void;
  updateTeamMember: (id: string, updatedFields: Partial<TeamMember>) => void;
  deleteTeamMember: (id: string) => void;

  // Food Category CRUD
  foodCategories: FoodCategory[];
  addFoodCategory: (nameTh: string, nameEn: string) => void;
  updateFoodCategory: (id: string, nameTh: string, nameEn: string) => void;
  deleteFoodCategory: (id: string) => void;

  // Dialog systems
  showAlert: (message: string, title?: string) => void;
  showConfirm: (message: string, onConfirm: () => void, onCancel?: () => void) => void;

  // GitHub Integration
  githubToken: string | null;
  githubUser: { username: string; avatarUrl: string; profileUrl: string } | null;
  connectGithub: () => Promise<boolean>;
  disconnectGithub: () => void;
  importStateData: (data: { suppliers?: any[], inventory?: any[], recipes?: any[], orders?: any[], foodCategories?: any[] }) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Dialog systems
  const [alertDialog, setAlertDialog] = useState<{ isOpen: boolean; message: string; title: string }>({
    isOpen: false,
    message: '',
    title: 'INFO // ข้อมูล'
  });

  const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; message: string; onConfirm: () => void; onCancel?: () => void }>({
    isOpen: false,
    message: '',
    onConfirm: () => {},
    onCancel: undefined
  });

  const showAlert = (message: string, title = 'INFO // ข้อมูล') => {
    setAlertDialog({ isOpen: true, message, title });
  };

  const showConfirm = (message: string, onConfirm: () => void, onCancel?: () => void) => {
    setConfirmDialog({
      isOpen: true,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      },
      onCancel: () => {
        if (onCancel) onCancel();
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  // GitHub States
  const [githubToken, setGithubToken] = useState<string | null>(() => {
    return localStorage.getItem('github_token');
  });
  const [githubUser, setGithubUser] = useState<{ username: string; avatarUrl: string; profileUrl: string } | null>(() => {
    const cached = localStorage.getItem('github_user');
    return cached ? JSON.parse(cached) : null;
  });

  const connectGithub = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/github/url');
      if (!response.ok) {
        throw new Error('ไม่สามารถดึงลิงก์เชื่อมต่อ GitHub จากเซิร์ฟเวอร์ได้');
      }
      const { url } = await response.json();

      const authWindow = window.open(url, 'github_oauth_popup', 'width=600,height=700');
      if (!authWindow) {
        showAlert('กรุณาเปิดสิทธิ์ให้เว็บบราวเซอร์เปิดป๊อปอัพ (Popups Allowed) เพื่อเชื่อมต่อ GitHub API', 'POPUP BLOCKED // ป๊อปอัปถูกบล็อก');
        return false;
      }
      return true;
    } catch (e: any) {
      console.error('Error connecting to GitHub:', e);
      showAlert(`เกิดความผิดพลาดในการเชื่อมต่อ: ${e.message || e}`, 'CONNECT FAILED // การเชื่อมต่อล้มเหลว');
      return false;
    }
  };

  const disconnectGithub = () => {
    setGithubToken(null);
    setGithubUser(null);
    localStorage.removeItem('github_token');
    localStorage.removeItem('github_user');
    showAlert('ยกเลิกการเชื่อมต่อกับบัญชี GitHub ของคุณเรียบร้อยแล้ว', 'DISCONNECT SUCCESS // ยกเลิกเชื่อมต่อแล้ว');
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return;
      }
      if (event.data?.type === 'GITHUB_AUTH_SUCCESS') {
        const { token, user } = event.data;
        setGithubToken(token);
        setGithubUser(user);
        localStorage.setItem('github_token', token);
        localStorage.setItem('github_user', JSON.stringify(user));
        showAlert(`เชื่อมต่อกับบัญชี GitHub "${user.username}" สำเร็จเรียบร้อย!`, 'GITHUB CONNECTED // เชื่อมต่อสำเร็จ');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Load initial state from localStorage if available
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const local = localStorage.getItem('rest_suppliers');
    return local ? JSON.parse(local) : initialSuppliers;
  });

  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const local = localStorage.getItem('rest_inventory');
    return local ? JSON.parse(local) : initialInventory;
  });

  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    const local = localStorage.getItem('rest_recipes');
    if (local) {
      try {
        const parsed = JSON.parse(local) as Recipe[];
        // Migrate old units like กก., แกลลอน, ขวด to กรัม for consistency
        return parsed.map(recipe => ({
          ...recipe,
          ingredients: recipe.ingredients.map(ing => {
            const u = (ing.unit || '').trim().toLowerCase();
            if (u === 'กก' || u === 'กก.' || u === 'กิโลกรัม' || u === 'กิโล' || u === 'kg' || u === 'kg.') {
              return { ...ing, quantity: ing.quantity * 1000, unit: 'กรัม' };
            }
            if (u === 'แกลลอน' || u === 'กล.' || u === 'gallon' || u === 'gallons') {
              return { ...ing, quantity: ing.quantity * 4000, unit: 'กรัม' };
            }
            if (u === 'ขวด' || u === 'ขวด.' || u === 'bottle' || u === 'bottles') {
              return { ...ing, quantity: ing.quantity * 700, unit: 'กรัม' };
            }
            return ing;
          })
        }));
      } catch (e) {
        return initialRecipes;
      }
    }
    return initialRecipes;
  });

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => {
    const local = localStorage.getItem('rest_team');
    return local ? JSON.parse(local) : initialTeam;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const local = localStorage.getItem('rest_orders');
    return local ? JSON.parse(local) : initialOrders;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const local = localStorage.getItem('rest_cart');
    return local ? JSON.parse(local) : [];
  });

  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('rest_active_tab') || 'dashboard';
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const defaultUser = initialTeam[0]?.id || 'tm_1';
    return localStorage.getItem('rest_curr_user_id') || defaultUser;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('rest_is_authenticated') === 'true';
  });

  const [foodCategories, setFoodCategories] = useState<FoodCategory[]>(() => {
    const local = localStorage.getItem('rest_food_categories');
    return local ? JSON.parse(local) : initialFoodCategories;
  });

  // Save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('rest_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('rest_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('rest_recipes', JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    localStorage.setItem('rest_team', JSON.stringify(teamMembers));
  }, [teamMembers]);

  useEffect(() => {
    localStorage.setItem('rest_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('rest_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('rest_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('rest_curr_user_id', currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem('rest_is_authenticated', isAuthenticated ? 'true' : 'false');
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('rest_food_categories', JSON.stringify(foodCategories));
  }, [foodCategories]);

  const login = (id: string, passwordStr: string): boolean => {
    const member = teamMembers.find(t => t.id === id);
    if (!member) {
      showAlert('ไม่พบรายชื่อผู้ใช้งานนี้ในระบบ', 'เข้าสู่ระบบล้มเหลว');
      return false;
    }
    const memberPassword = member.password || '1234';
    if (memberPassword === passwordStr) {
      setCurrentUserId(id);
      setIsAuthenticated(true);
      showAlert(`ยินดีต้อนรับ ${member.name} เข้าสู่ระบบ`, 'เข้าสู่ระบบสำเร็จ');
      return true;
    } else {
      showAlert('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง', 'เข้าสู่ระบบล้มเหลว');
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    showAlert('ออกจากระบบจัดซื้อและจัดการซัพพลายเออร์สำเร็จ', 'ออกจากระบบสำเร็จ');
  };

  const importStateData = (data: { suppliers?: any[], inventory?: any[], recipes?: any[], orders?: any[], foodCategories?: any[] }) => {
    if (data.suppliers) {
      setSuppliers(data.suppliers);
      localStorage.setItem('rest_suppliers', JSON.stringify(data.suppliers));
    }
    if (data.inventory) {
      setInventory(data.inventory);
      localStorage.setItem('rest_inventory', JSON.stringify(data.inventory));
    }
    if (data.recipes) {
      setRecipes(data.recipes);
      localStorage.setItem('rest_recipes', JSON.stringify(data.recipes));
    }
    if (data.orders) {
      setOrders(data.orders);
      localStorage.setItem('rest_orders', JSON.stringify(data.orders));
    }
    if (data.foodCategories) {
      setFoodCategories(data.foodCategories);
      localStorage.setItem('rest_food_categories', JSON.stringify(data.foodCategories));
    }
    showAlert('ทำการนำเข้าและกู้คืนข้อมูลระบบเสร็จสิ้นเรียบร้อย!', 'SYNC SUCCESS // นำเข้าข้อมูลสำเร็จ');
  };

  // Cart Operations
  const addToCart = (items: Array<{ sku: string; name: string; price: number; qtyNeeded: number; supplier?: string; unit?: string }>) => {
    setCart(prev => {
      const newCart = [...prev];
      items.forEach(newItem => {
        // Resolve supplier if not specified
        let resolvedSupplier = newItem.supplier || '';
        let resolvedUnit = newItem.unit || 'กรัม';
        
        if (!resolvedSupplier) {
          const foundSup = suppliers.find(s => s.items.some(item => item.sku === newItem.sku));
          resolvedSupplier = foundSup ? foundSup.name : 'ทั่วไป';
          const foundItem = foundSup?.items.find(item => item.sku === newItem.sku);
          resolvedUnit = foundItem?.unit || resolvedUnit;
        }

        const existingIndex = newCart.findIndex(
          c => c.sku === newItem.sku && c.supplier === resolvedSupplier
        );

        if (existingIndex > -1) {
          newCart[existingIndex].quantity += newItem.qtyNeeded;
        } else {
          newCart.push({
            id: 'cart_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            sku: newItem.sku,
            name: newItem.name,
            price: newItem.price,
            quantity: newItem.qtyNeeded,
            supplier: resolvedSupplier,
            unit: resolvedUnit
          });
        }
      });
      return newCart;
    });
  };

  const removeCartItem = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const updateCartItemQty = (id: string, qty: number) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: Math.max(1, qty) } : item));
  };

  // Order Operations
  const completeOrder = (details: { customerName: string; phone: string; address?: string; shippingCost?: number }) => {
    if (cart.length === 0) return;

    // Calculate totals
    const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const shippingCost = details.shippingCost !== undefined ? details.shippingCost : (subtotal > 2000 ? 0 : 100);
    const taxAmount = Math.round(subtotal * 0.07 * 100) / 100;
    const grandTotal = subtotal + shippingCost + taxAmount;

    const newOrder: Order = {
      id: 'PO-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(100 + Math.random() * 900),
      customerName: details.customerName,
      phone: details.phone,
      address: details.address,
      items: [...cart],
      subtotal,
      shippingCost,
      taxAmount,
      grandTotal,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setActiveTab('orders'); // Go to order history tracker
  };

  const cancelOrder = (orderId: string) => {
    setOrders(prev => prev.map(order => order.id === orderId ? { ...order, status: 'cancelled' } : order));
  };

  const confirmReceiveOrder = (orderId: string) => {
    setOrders(prev => {
      const activeOrder = prev.find(o => o.id === orderId);
      if (!activeOrder) return prev;

      // Update inventory stock for each received item
      setInventory(prevInv => {
        const newInv = [...prevInv];
        activeOrder.items.forEach(orderItem => {
          const invIndex = newInv.findIndex(inv => inv.sku.toLowerCase() === orderItem.sku.toLowerCase());
          if (invIndex > -1) {
            newInv[invIndex] = {
              ...newInv[invIndex],
              currentStock: newInv[invIndex].currentStock + orderItem.quantity,
              lastUpdated: new Date().toISOString()
            };
          } else {
            // Add new item to inventory if not found
            newInv.push({
              id: 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
              sku: orderItem.sku,
              name: orderItem.name,
              category: 'วัตถุดิบนำเข้า',
              currentStock: orderItem.quantity,
              minStock: 5,
              unit: orderItem.unit || 'หน่วย',
              lastUpdated: new Date().toISOString()
            });
          }
        });
        return newInv;
      });

      // Mark order as received
      const currentUser = teamMembers.find(t => t.id === currentUserId);
      return prev.map(order => order.id === orderId ? {
        ...order,
        status: 'received',
        receivedAt: new Date().toISOString(),
        signatureName: currentUser ? currentUser.name : 'ผู้ตรวจรับระบบ'
      } : order);
    });
  };

  // Supplier CRUD
  const addSupplier = (name: string, contact: string, phone: string, minOrder?: number, email?: string) => {
    const newSup: Supplier = {
      id: 'sup_' + Date.now(),
      name,
      contact,
      phone,
      items: [],
      minOrder: minOrder !== undefined ? minOrder : 1000, // Default to 1000
      email: email || ''
    };
    setSuppliers(prev => [...prev, newSup]);
  };

  const updateSupplier = (id: string, updatedFields: Partial<Supplier>) => {
    setSuppliers(prev => prev.map(s => s.id === id ? { ...s, ...updatedFields } : s));
  };

  const deleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
  };

  const addSuppliedItem = (supplierId: string, sku: string, name: string, price: number, unit: string, quantity: number) => {
    setSuppliers(prev => prev.map(s => {
      if (s.id !== supplierId) return s;
      
      const newItem = {
        id: 'item_' + Date.now(),
        sku,
        name,
        price,
        unit,
        quantity
      };

      // Check if SKU already exists in catalog
      const existingIdx = s.items.findIndex(item => item.sku.toLowerCase() === sku.toLowerCase());
      const updatedItems = [...s.items];
      if (existingIdx > -1) {
        updatedItems[existingIdx] = newItem;
      } else {
        updatedItems.push(newItem);
      }

      return { ...s, items: updatedItems };
    }));

    // Also update/insert into general inventory if it doesn't exist
    setInventory(prevInv => {
      const exists = prevInv.some(inv => inv.sku.toLowerCase() === sku.toLowerCase());
      if (!exists) {
        return [
          ...prevInv,
          {
            id: 'inv_' + Date.now(),
            sku,
            name,
            category: 'วัตถุดิบนำเข้า',
            currentStock: 0,
            minStock: 5,
            unit,
            lastUpdated: new Date().toISOString()
          }
        ];
      }
      return prevInv;
    });
  };

  const addSuppliedItems = (
    supplierId: string, 
    items: Array<{ sku: string; name: string; price: number; unit: string; quantity: number }>
  ) => {
    setSuppliers(prev => prev.map(s => {
      if (s.id !== supplierId) return s;
      
      const updatedItems = [...s.items];
      
      items.forEach((item, index) => {
        const newItem = {
          id: 'item_' + (Date.now() + index),
          sku: item.sku,
          name: item.name,
          price: item.price,
          unit: item.unit,
          quantity: item.quantity
        };
        
        // Check if SKU already exists in catalog
        const existingIdx = updatedItems.findIndex(existing => existing.sku.toLowerCase() === item.sku.toLowerCase());
        if (existingIdx > -1) {
          updatedItems[existingIdx] = newItem;
        } else {
          updatedItems.push(newItem);
        }
      });
      
      return { ...s, items: updatedItems };
    }));

    // Also update/insert into general inventory if they don't exist
    setInventory(prevInv => {
      const updatedInv = [...prevInv];
      
      items.forEach((item, index) => {
        const exists = updatedInv.some(inv => inv.sku.toLowerCase() === item.sku.toLowerCase());
        if (!exists) {
          updatedInv.push({
            id: 'inv_' + (Date.now() + index),
            sku: item.sku,
            name: item.name,
            category: 'วัตถุดิบนำเข้า',
            currentStock: 0,
            minStock: 5,
            unit: item.unit,
            lastUpdated: new Date().toISOString()
          });
        }
      });
      
      return updatedInv;
    });
  };

  const deleteSuppliedItem = (supplierId: string, itemId: string) => {
    setSuppliers(prev => prev.map(s => {
      if (s.id !== supplierId) return s;
      return { ...s, items: s.items.filter(item => item.id !== itemId) };
    }));
  };

  const updateSuppliedItem = (supplierId: string, itemId: string, updatedFields: Partial<SuppliedItem>) => {
    setSuppliers(prev => prev.map(s => {
      if (s.id !== supplierId) return s;
      const updatedItems = s.items.map(item => {
        if (item.id !== itemId) return item;
        const newItem = { ...item, ...updatedFields };
        return newItem;
      });
      return { ...s, items: updatedItems };
    }));

    // If name/unit/sku changed, we can also update general inventory or let it auto-resolve
    if (updatedFields.sku || updatedFields.name || updatedFields.unit) {
      setInventory(prevInv => {
        return prevInv.map(inv => {
          // If we matched the old SKU or the new SKU
          if (inv.sku.toLowerCase() === (updatedFields.sku || '').toLowerCase() || (updatedFields.name && inv.name === updatedFields.name)) {
            return {
              ...inv,
              sku: updatedFields.sku || inv.sku,
              name: updatedFields.name || inv.name,
              unit: updatedFields.unit || inv.unit,
              lastUpdated: new Date().toISOString()
            };
          }
          return inv;
        });
      });
    }
  };

  // Recipe CRUD
  const addRecipe = (recipe: Recipe) => {
    setRecipes(prev => [...prev, recipe]);
  };

  const updateRecipe = (id: string, updatedRecipe: Partial<Recipe>) => {
    setRecipes(prev => prev.map(r => r.id === id ? { ...r, ...updatedRecipe } as Recipe : r));
  };

  const deleteRecipe = (id: string) => {
    setRecipes(prev => prev.filter(r => r.id !== id));
  };

  // Food Category CRUD
  const addFoodCategory = (nameTh: string, nameEn: string) => {
    const newCat: FoodCategory = {
      id: 'cat_' + Date.now(),
      nameTh: nameTh.trim(),
      nameEn: nameEn.trim()
    };
    setFoodCategories(prev => [...prev, newCat]);
  };

  const updateFoodCategory = (id: string, nameTh: string, nameEn: string) => {
    setFoodCategories(prev => prev.map(c => c.id === id ? { ...c, nameTh: nameTh.trim(), nameEn: nameEn.trim() } : c));
  };

  const deleteFoodCategory = (id: string) => {
    setFoodCategories(prev => prev.filter(c => c.id !== id));
  };

  // Inventory Stock Adjustment
  const adjustStock = (id: string, quantity: number) => {
    setInventory(prev => prev.map(item => item.id === id ? {
      ...item,
      currentStock: Math.max(0, quantity),
      lastUpdated: new Date().toISOString()
    } : item));
  };

  const addInventoryItem = (sku: string, name: string, category: string, currentStock: number, minStock: number, unit: string) => {
    const newItem: InventoryItem = {
      id: 'inv_' + Date.now(),
      sku,
      name,
      category,
      currentStock,
      minStock,
      unit,
      lastUpdated: new Date().toISOString()
    };
    setInventory(prev => [...prev, newItem]);
  };

  const updateInventoryItem = (id: string, updatedFields: Partial<InventoryItem>) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, ...updatedFields } : item));
  };

  const deleteInventoryItem = (id: string) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  // Team CRUD
  const addTeamMember = (name: string, role: string, phone: string, password?: string) => {
    const newMember: TeamMember = {
      id: 'tm_' + Date.now(),
      name,
      role,
      phone,
      password: password || '1234'
    };
    setTeamMembers(prev => [...prev, newMember]);
  };

  const updateTeamMember = (id: string, updatedFields: Partial<TeamMember>) => {
    setTeamMembers(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
  };

  const deleteTeamMember = (id: string) => {
    setTeamMembers(prev => prev.filter(t => t.id !== id));
    // Reset currentUserId if deleted
    if (currentUserId === id) {
      setCurrentUserId(initialTeam[0]?.id || 'tm_1');
    }
  };

  return (
    <AppStateContext.Provider value={{
      suppliers,
      inventory,
      recipes,
      teamMembers,
      orders,
      cart,
      activeTab,
      currentUserId,
      isAuthenticated,
      setActiveTab,
      setCurrentUserId,
      setIsAuthenticated,
      login,
      logout,
      addToCart,
      removeCartItem,
      clearCart,
      updateCartItemQty,
      completeOrder,
      cancelOrder,
      confirmReceiveOrder,
      addSupplier,
      updateSupplier,
      deleteSupplier,
      addSuppliedItem,
      addSuppliedItems,
      updateSuppliedItem,
      deleteSuppliedItem,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      foodCategories,
      addFoodCategory,
      updateFoodCategory,
      deleteFoodCategory,
      adjustStock,
      addInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      addTeamMember,
      updateTeamMember,
      deleteTeamMember,
      showAlert,
      showConfirm,
      githubToken,
      githubUser,
      connectGithub,
      disconnectGithub,
      importStateData
    }}>
      {children}

      {/* Custom AlertDialog Overlay */}
      {alertDialog.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="bg-[#0A0A0A] border border-[#FF3E00]/30 w-full max-w-sm p-6 relative flex flex-col text-left">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono text-[#FF3E00] mb-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#FF3E00]"></span>
              {alertDialog.title}
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed font-sans mb-5 whitespace-pre-line">
              {alertDialog.message}
            </p>
            <button
              onClick={() => setAlertDialog(prev => ({ ...prev, isOpen: false }))}
              className="w-full h-9 bg-white text-black hover:bg-[#FF3E00] hover:text-white text-xs font-mono font-bold uppercase transition-all cursor-pointer"
            >
              CLOSE // ปิดหน้าต่าง
            </button>
          </div>
        </div>
      )}

      {/* Custom ConfirmDialog Overlay */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
          <div className="bg-[#0A0A0A] border border-[#FF3E00]/30 w-full max-w-sm p-6 relative flex flex-col text-left">
            <h3 className="text-xs font-bold tracking-tight uppercase font-mono text-white mb-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#FF3E00]"></span>
              CONFIRMATION REQUIRED // ยืนยันการทำรายการ
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed font-sans mb-5 whitespace-pre-line">
              {confirmDialog.message}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  if (confirmDialog.onCancel) confirmDialog.onCancel();
                  else setConfirmDialog(prev => ({ ...prev, isOpen: false }));
                }}
                className="h-9 border border-white/10 hover:border-white/20 bg-neutral-950 text-neutral-400 hover:text-white text-xs font-mono font-bold uppercase transition-all cursor-pointer"
              >
                CANCEL // ยกเลิก
              </button>
              <button
                onClick={() => {
                  if (confirmDialog.onConfirm) confirmDialog.onConfirm();
                }}
                className="h-9 bg-[#FF3E00] hover:bg-[#E03600] text-white text-xs font-mono font-bold uppercase transition-all cursor-pointer"
              >
                CONFIRM // ยืนยัน
              </button>
            </div>
          </div>
        </div>
      )}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};
