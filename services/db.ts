import { Product, Sale, Expense } from '../types';
import { INITIAL_PRODUCTS } from '../constants';

// Simple Promise-based wrapper for IndexedDB
const DB_NAME = 'DoubleSamPOS_DB';
const DB_VERSION = 1;

export const initDB = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject('Error opening DB');

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      if (!db.objectStoreNames.contains('products')) {
        const productStore = db.createObjectStore('products', { keyPath: 'id' });
        productStore.createIndex('barcode', 'barcode', { unique: true });
        // Seed initial data
        INITIAL_PRODUCTS.forEach(p => productStore.add(p));
      }
      
      if (!db.objectStoreNames.contains('sales')) {
        const saleStore = db.createObjectStore('sales', { keyPath: 'id' });
        saleStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      if (!db.objectStoreNames.contains('expenses')) {
        db.createObjectStore('expenses', { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve();
  });
};

const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject('Error opening DB');
    request.onsuccess = () => resolve(request.result);
  });
};

export const getProducts = async (): Promise<Product[]> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('products', 'readonly');
    const store = tx.objectStore('products');
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const updateProductStock = async (id: string, newStock: number): Promise<void> => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('products', 'readwrite');
        const store = tx.objectStore('products');
        const getReq = store.get(id);
        
        getReq.onsuccess = () => {
            const product = getReq.result as Product;
            if (product) {
                product.stock = newStock;
                store.put(product);
                resolve();
            } else {
                reject('Product not found');
            }
        };
        getReq.onerror = () => reject(getReq.error);
    });
}

export const updateProduct = async (product: Product): Promise<void> => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('products', 'readwrite');
        const store = tx.objectStore('products');
        const request = store.put(product); // put updates if key exists
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
};

export const addSale = async (sale: Sale): Promise<void> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['sales', 'products'], 'readwrite');
    const saleStore = tx.objectStore('sales');
    const productStore = tx.objectStore('products');

    saleStore.add(sale);

    // Update stock for each item
    sale.items.forEach(item => {
        const getReq = productStore.get(item.productId);
        getReq.onsuccess = () => {
            const product = getReq.result as Product;
            if (product) {
                product.stock -= item.quantity;
                productStore.put(product);
            }
        };
    });

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const getSales = async (): Promise<Sale[]> => {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('sales', 'readonly');
    const store = tx.objectStore('sales');
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const addProduct = async (product: Product): Promise<void> => {
    const db = await getDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction('products', 'readwrite');
        const store = tx.objectStore('products');
        
        // Use .add() instead of .put() to strictly ensure we don't overwrite if ID conflicts, 
        // though UUIDs make that rare. The main error source will be the unique 'barcode' index.
        const request = store.add(product);
        
        tx.oncomplete = () => resolve();
        tx.onerror = () => {
             // Pass the specific error (e.g. ConstraintError) up
             reject(tx.error);
        };
    });
};