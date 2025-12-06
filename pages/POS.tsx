import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Sale } from '../types';
import { Search, Plus, Trash2, CreditCard, Banknote, ScanBarcode, ShoppingCart, ChevronDown, ChevronUp, Receipt, X } from 'lucide-react';

export const POS = () => {
  const { products, cart, addToCart, removeFromCart, processSale, user } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState(false);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode.includes(searchTerm)
  );

  const totalAmount = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckout = async (method: 'CASH' | 'CARD') => {
    setProcessing(true);
    // Simulate processing delay
    setTimeout(async () => {
        const sale = await processSale(method);
        if (sale) {
            setLastSale(sale);
            setProcessing(false);
            setShowReceiptModal(true);
            setIsMobileCartOpen(false);
            setViewingReceipt(false); // Reset to summary view initially
        } else {
            setProcessing(false);
            alert("Error processing sale");
        }
    }, 1000);
  };

  const DigitalReceipt = ({ sale }: { sale: Sale }) => (
    <div className="bg-white p-6 rounded-lg shadow-inner border border-gray-200 font-mono text-sm max-w-xs mx-auto">
        <div className="text-center mb-4">
            <h2 className="font-bold text-xl uppercase">Double Sam</h2>
            <p className="text-xs text-gray-500">Supermarket & Stores</p>
            <p className="text-xs text-gray-500">Lagos, Nigeria</p>
            <p className="text-xs text-gray-500 mt-2">{new Date(sale.timestamp).toLocaleString()}</p>
        </div>
        <div className="border-b border-dashed border-gray-300 mb-2"></div>
        <div className="space-y-2 mb-4">
            {sale.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                    <span>{item.name} <span className="text-xs text-gray-400">x{item.quantity}</span></span>
                    <span>₦{item.total.toFixed(2)}</span>
                </div>
            ))}
        </div>
        <div className="border-b border-dashed border-gray-300 mb-2"></div>
        <div className="flex justify-between font-bold text-lg mb-1">
            <span>TOTAL</span>
            <span>₦{sale.totalAmount.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mb-4">
            <span>Payment Method</span>
            <span>{sale.paymentMethod}</span>
        </div>
        <div className="text-center text-xs text-gray-400 mt-4">
            <p>Cashier: {user?.name}</p>
            <p>Ref: {sale.id.slice(0, 8)}</p>
            <p className="mt-2">Thank you for shopping!</p>
        </div>
    </div>
  );

  return (
    <div className="flex h-full gap-6 relative">
      {/* Product Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="mb-4 md:mb-6 flex gap-2 md:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full pl-10 pr-4 py-2 md:py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="bg-gray-800 text-white px-3 md:px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-gray-700 transition-colors">
            <ScanBarcode size={20} />
            <span className="hidden md:inline">Scan</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 overflow-y-auto pb-24 md:pb-4 pr-1">
          {filteredProducts.map(product => (
            <button 
              key={product.id}
              onClick={() => addToCart(product)}
              disabled={product.stock <= 0}
              className={`bg-white p-3 md:p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all text-left flex flex-col h-full group ${product.stock <= 0 ? 'opacity-50 cursor-not-allowed' : 'hover:border-brand-300'}`}
            >
              <div className="h-24 md:h-32 bg-gray-50 rounded-lg mb-3 flex items-center justify-center overflow-hidden relative">
                 <img src={product.imageUrl} alt={product.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                 {product.stock <= 0 && (
                     <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                         <span className="bg-red-500 text-white text-[10px] md:text-xs px-2 py-1 rounded font-bold">OUT OF STOCK</span>
                     </div>
                 )}
              </div>
              <div className="flex-1 min-h-0">
                 <h3 className="font-semibold text-gray-800 leading-tight mb-1 text-sm md:text-base line-clamp-2">{product.name}</h3>
                 <p className="text-xs text-gray-500 mb-2">{product.category}</p>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-base md:text-lg font-bold text-brand-600">₦{product.price.toFixed(2)}</span>
                <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus size={16} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Cart Toggle Bar (Visible on small screens) */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-40">
        <button 
          onClick={() => setIsMobileCartOpen(!isMobileCartOpen)}
          className="w-full bg-brand-900 text-white p-4 rounded-xl shadow-xl flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="bg-brand-700 px-3 py-1 rounded-lg font-bold text-sm">
              {totalItems} items
            </div>
            <span className="font-semibold">₦{totalAmount.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-brand-200">
            View Order <ChevronUp size={16} className={`transition-transform ${isMobileCartOpen ? 'rotate-180' : ''}`} />
          </div>
        </button>
      </div>

      {/* Cart Sidebar / Modal */}
      <div className={`
        fixed inset-0 z-50 bg-white md:static md:z-auto md:bg-transparent
        flex flex-col md:w-96 md:h-full md:rounded-2xl md:shadow-lg md:border md:border-gray-100
        transition-transform duration-300 ease-in-out
        ${isMobileCartOpen ? 'translate-y-0' : 'translate-y-[110%] md:translate-y-0'}
      `}>
        {/* Mobile Cart Header */}
        <div className="md:hidden p-4 border-b flex justify-between items-center bg-gray-50">
           <h2 className="font-bold text-lg">Current Order</h2>
           <button onClick={() => setIsMobileCartOpen(false)} className="p-2 bg-gray-200 rounded-full">
             <ChevronDown size={20} />
           </button>
        </div>

        {/* Desktop Cart Header */}
        <div className="hidden md:block p-5 border-b border-gray-100 bg-gray-50 rounded-t-2xl">
          <h2 className="font-bold text-lg text-gray-800">Current Order</h2>
          <p className="text-sm text-gray-500">{cart.length} items</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <ShoppingCart size={24} />
                </div>
                <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg group">
                <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                    x{item.quantity}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-800 truncate">{item.name}</h4>
                  <p className="text-sm text-gray-500">₦{(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="text-gray-400 hover:text-red-500 p-2 md:opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-5 bg-gray-50 border-t border-gray-100 md:rounded-b-2xl">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-bold text-gray-800">₦{totalAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center mb-6">
            <span className="text-gray-600">Tax (0%)</span>
            <span className="font-bold text-gray-800">₦0.00</span>
          </div>
          <div className="flex justify-between items-center mb-6 text-xl">
            <span className="font-bold text-gray-800">Total</span>
            <span className="font-bold text-brand-600">₦{totalAmount.toFixed(2)}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
                onClick={() => handleCheckout('CASH')}
                disabled={cart.length === 0 || processing}
                className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
            >
                {processing ? '...' : <><Banknote size={20} /> Cash</>}
            </button>
            <button 
                onClick={() => handleCheckout('CARD')}
                disabled={cart.length === 0 || processing}
                className="bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
            >
                {processing ? '...' : <><CreditCard size={20} /> Card</>}
            </button>
          </div>
        </div>
      </div>

      {/* Success / Receipt Modal */}
      {showReceiptModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
              <div className="bg-white rounded-2xl shadow-2xl text-center max-w-md w-full animate-in zoom-in-95 duration-200 overflow-hidden relative">
                  <button 
                    onClick={() => setShowReceiptModal(false)}
                    className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    <X size={20} />
                  </button>
                  
                  {viewingReceipt && lastSale ? (
                      <div className="p-6 bg-gray-50">
                          <DigitalReceipt sale={lastSale} />
                          <button 
                            onClick={() => window.print()} 
                            className="mt-4 w-full py-3 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-900 transition-colors"
                          >
                            Print Receipt
                          </button>
                          <button 
                            onClick={() => setViewingReceipt(false)} 
                            className="mt-2 w-full py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-lg transition-colors"
                          >
                            Back to Summary
                          </button>
                      </div>
                  ) : (
                      <div className="p-8">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
                            <ScanBarcode size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">Sale Complete!</h3>
                        <p className="text-gray-500 mb-6">Transaction recorded successfully.</p>
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={() => setViewingReceipt(true)}
                                className="w-full py-3 border border-brand-200 text-brand-700 bg-brand-50 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-brand-100 transition-colors"
                            >
                                <Receipt size={20} /> View Digital Receipt
                            </button>
                            <button 
                                onClick={() => setShowReceiptModal(false)}
                                className="w-full py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-colors"
                            >
                                New Sale
                            </button>
                        </div>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};