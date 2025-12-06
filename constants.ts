import { Product, User, UserRole } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Sam (Owner)', role: UserRole.OWNER, pin: '1111' },
  { id: 'u2', name: 'Sarah (Manager)', role: UserRole.MANAGER, pin: '2222' },
  { id: 'u3', name: 'Chris (Cashier)', role: UserRole.CASHIER, pin: '3333' },
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Bokku bread', barcode: '1001', price: 1000, cost: 1500, stock: 45, category: 'Dairy', imageUrl: 'https://shoponclick.ng/storage/2024/11/InShot_20241113_134710275.jpg' },
  { id: 'p2', name: 'Semolina', barcode: '1002', price: 5500, cost: 6500, stock: 20, category: 'Bakery', imageUrl: 'https://www.iyalojadirect.com/wp-content/uploads/2022/02/Honeywell-semolina.png' },
  { id: 'p3', name: 'Eggs ', barcode: '1003', price: 4050, cost: 5000, stock: 12, category: 'Dairy', imageUrl: 'https://gofflepoultry.com/wp-content/uploads/2020/05/ExtraLargeBrownTray-416x353.png' },
  { id: 'p4', name: 'St louis sugar', barcode: '1004', price: 1500, cost: 2500.80, stock: 150, category: 'Produce', imageUrl: 'https://quickmart.s3.amazonaws.com/products_images/St_louis_cube_sugar20200203100459147703-20220406073527867748.jpg' },
  { id: 'p5', name: 'Coca Cola 1L', barcode: '1005', price: 1200, cost: 1500, stock: 60, category: 'Beverages', imageUrl: 'https://www.foodlocker.com.ng/public/product/coca%20cola%201L%20Mama.png' },
  { id: 'p6', name: 'Basmati Rice 5kg', barcode: '1006', price: 15000.00, cost: 18000.00, stock: 8, category: 'Pantry', imageUrl: 'https://m.media-amazon.com/images/I/61SkNkfCIcL._AC_SL1500_.jpg' },
];

export const APP_NAME = "Double Sam SmartPOS";