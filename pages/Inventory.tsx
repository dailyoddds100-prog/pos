import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Product } from '../types';
import { addProduct, updateProduct } from '../services/db';
import { Plus, Edit2, AlertCircle, X } from 'lucide-react';

export const Inventory = () => {
  const { products, refreshProducts } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({
      category: 'General',
      stock: 0,
      price: 0,
      cost: 0
  });

  const generateId = () => {
      return typeof crypto !== 'undefined' && crypto.randomUUID 
          ? crypto.randomUUID() 
          : 'p_' + Date.now() + Math.random().toString(36).substr(2, 9);
  };

  const openAddModal = () => {
      setIsEditing(false);
      setCurrentProduct({ category: 'General', stock: 0, price: 0, cost: 0 });
      setShowModal(true);
  };

  const openEditModal = (product: Product) => {
      setIsEditing(true);
      setCurrentProduct({ ...product });
      setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!currentProduct.name || !currentProduct.barcode) {
          alert("Please fill in the product name and barcode.");
          return;
      }

      setLoading(true);
      try {
          const productData = {
              ...currentProduct,
              // Ensure numbers are actually numbers
              price: Number(currentProduct.price) || 0,
              cost: Number(currentProduct.cost) || 0,
              stock: Number(currentProduct.stock) || 0,
          } as Product;

          if (isEditing) {
              await updateProduct(productData);
              alert("Product updated successfully!");
          } else {
              productData.id = generateId();
              productData.imageUrl = `https://picsum.photos/200?random=${Math.random()}`;
              await addProduct(productData);
              alert("Product added successfully!");
          }
          
          await refreshProducts();
          setShowModal(false);
          setCurrentProduct({ category: 'General', stock: 0, price: 0, cost: 0 });
      } catch (error) {
          console.error("Failed to save product:", error);
          if (error instanceof DOMException && error.name === 'ConstraintError') {
              alert("Error: A product with this barcode already exists.");
          } else {
              alert("Failed to save product. Please check the console for details.");
          }
      } finally {
          setLoading(false);
      }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Product Inventory</h2>
          <button 
            onClick={openAddModal}
            className="bg-brand-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-brand-700 transition-colors w-full md:w-auto justify-center"
          >
              <Plus size={20} /> Add Product
          </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="p-4 font-semibold text-gray-600 text-sm">Product Name</th>
                        <th className="p-4 font-semibold text-gray-600 text-sm">Barcode</th>
                        <th className="p-4 font-semibold text-gray-600 text-sm">Category</th>
                        <th className="p-4 font-semibold text-gray-600 text-sm text-right">Cost</th>
                        <th className="p-4 font-semibold text-gray-600 text-sm text-right">Price</th>
                        <th className="p-4 font-semibold text-gray-600 text-sm text-center">Stock</th>
                        <th className="p-4 font-semibold text-gray-600 text-sm">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {products.map(p => (
                        <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                            <td className="p-4">
                                <div className="font-medium text-gray-900">{p.name}</div>
                            </td>
                            <td className="p-4 text-gray-500 font-mono text-sm">{p.barcode}</td>
                            <td className="p-4 text-gray-500">
                                <span className="px-2 py-1 bg-gray-100 rounded text-xs">{p.category}</span>
                            </td>
                            <td className="p-4 text-gray-500 text-right">₦{p.cost.toFixed(2)}</td>
                            <td className="p-4 text-gray-900 font-medium text-right">₦{p.price.toFixed(2)}</td>
                            <td className="p-4 text-center">
                                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
                                    p.stock < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                }`}>
                                    {p.stock < 10 && <AlertCircle size={12} />}
                                    {p.stock} units
                                </div>
                            </td>
                            <td className="p-4">
                                <button 
                                  onClick={() => openEditModal(p)}
                                  className="p-2 hover:bg-gray-200 rounded-lg text-brand-600 transition-colors"
                                  title="Edit Product"
                                >
                                    <Edit2 size={16} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh]">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">{isEditing ? 'Edit Product' : 'Add New Product'}</h3>
                    <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                  </div>
                  
                  <form onSubmit={handleSave} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                          <input required className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 focus:outline-none" value={currentProduct.name || ''} onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})} />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
                            <input required className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 focus:outline-none" value={currentProduct.barcode || ''} onChange={e => setCurrentProduct({...currentProduct, barcode: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <input required className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 focus:outline-none" value={currentProduct.category || ''} onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})} />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Price (₦)</label>
                            <input type="number" step="0.01" required className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 focus:outline-none" value={currentProduct.price || ''} onChange={e => setCurrentProduct({...currentProduct, price: parseFloat(e.target.value)})} />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cost (₦)</label>
                            <input type="number" step="0.01" required className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 focus:outline-none" value={currentProduct.cost || ''} onChange={e => setCurrentProduct({...currentProduct, cost: parseFloat(e.target.value)})} />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                            <input type="number" required className="w-full border p-2 rounded focus:ring-2 focus:ring-brand-500 focus:outline-none" value={currentProduct.stock?.toString() || ''} onChange={e => setCurrentProduct({...currentProduct, stock: parseInt(e.target.value)})} />
                        </div>
                      </div>
                      <div className="flex gap-3 mt-6">
                          <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 md:py-2 border rounded hover:bg-gray-50 transition-colors">Cancel</button>
                          <button type="submit" disabled={loading} className="flex-1 py-3 md:py-2 bg-brand-600 text-white rounded hover:bg-brand-700 transition-colors disabled:opacity-50">
                              {loading ? 'Saving...' : (isEditing ? 'Update Product' : 'Save Product')}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};