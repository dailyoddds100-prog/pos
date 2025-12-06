export enum UserRole {
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  CASHIER = 'CASHIER'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  pin: string;
}

export interface Product {
  id: string;
  name: string;
  barcode: string;
  price: number;
  cost: number;
  stock: number;
  category: string;
  imageUrl?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Sale {
  id: string;
  timestamp: number;
  cashierId: string;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: 'CASH' | 'CARD';
  synced: boolean;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  timestamp: number;
  synced: boolean;
}

export interface DashboardStats {
  totalSales: number;
  transactionCount: number;
  topProduct: string;
  lowStockCount: number;
}