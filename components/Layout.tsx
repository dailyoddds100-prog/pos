import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { LogOut, ShoppingCart, LayoutDashboard, Package, ShieldAlert, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const Layout = ({ children }: { children?: React.ReactNode }) => {
  const { user, logout, isOffline } = useApp();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (!user) return <>{children}</>;

  const isActive = (path: string) => location.pathname === path ? "bg-brand-600 text-white" : "text-gray-300 hover:bg-brand-800 hover:text-white";
  
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-brand-900 text-white flex flex-col shadow-xl transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Double Sam</h1>
            <p className="text-brand-500 text-sm">SmartPOS System</p>
          </div>
          <button onClick={closeMobileMenu} className="md:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <Link 
            to="/pos" 
            onClick={closeMobileMenu}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/pos')}`}
          >
            <ShoppingCart size={20} />
            <span className="font-medium">POS Terminal</span>
          </Link>
          
          {(user.role === 'OWNER' || user.role === 'MANAGER') && (
            <>
              <Link 
                to="/dashboard" 
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/dashboard')}`}
              >
                <LayoutDashboard size={20} />
                <span className="font-medium">Dashboard</span>
              </Link>
              <Link 
                to="/inventory" 
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive('/inventory')}`}
              >
                <Package size={20} />
                <span className="font-medium">Inventory</span>
              </Link>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-brand-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-brand-700 flex items-center justify-center font-bold">
              {user.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-brand-400">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={() => { closeMobileMenu(); logout(); }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-brand-800 hover:bg-brand-700 rounded-md transition-colors text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative w-full overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-8 shadow-sm z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg md:text-xl font-semibold text-gray-800 truncate">
              {location.pathname === '/pos' && 'Checkout Terminal'}
              {location.pathname === '/dashboard' && 'Business Overview'}
              {location.pathname === '/inventory' && 'Stock Management'}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
             {isOffline ? (
                <span className="flex items-center gap-2 px-2 md:px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold border border-amber-200 whitespace-nowrap">
                  <ShieldAlert size={14} /> <span className="hidden md:inline">OFFLINE MODE</span><span className="md:hidden">OFFLINE</span>
                </span>
             ) : (
                <span className="flex items-center gap-2 px-2 md:px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold border border-green-200 whitespace-nowrap">
                   <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> <span className="hidden md:inline">SYSTEM ONLINE</span><span className="md:hidden">ONLINE</span>
                </span>
             )}
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 md:p-6 relative">
            {children}
        </div>
      </main>
    </div>
  );
};