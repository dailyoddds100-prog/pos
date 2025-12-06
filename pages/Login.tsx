import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { MOCK_USERS } from '../constants';
import { UserRole } from '../types';
import { useNavigate } from 'react-router-dom';
import { Lock, Store } from 'lucide-react';

export const Login = () => {
  const { login } = useApp();
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = MOCK_USERS.find(u => u.id === selectedUser);
    if (user && user.pin === pin) {
      login(user);
      navigate(user.role === UserRole.CASHIER ? '/pos' : '/dashboard');
    } else {
      setError('Invalid PIN code');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-brand-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-brand-600 p-8 text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-brand-600">
                <Store size={32} />
            </div>
            <h1 className="text-2xl font-bold text-white">Double Sam SmartPOS</h1>
            <p className="text-brand-100 text-sm">System Access</p>
        </div>
        
        <div className="p-8">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select User</label>
              <div className="grid grid-cols-1 gap-2">
                {MOCK_USERS.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => { setSelectedUser(u.id); setError(''); }}
                    className={`p-3 rounded-lg border text-left flex items-center justify-between transition-all ${
                      selectedUser === u.id 
                      ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200' 
                      : 'border-gray-200 hover:border-brand-300'
                    }`}
                  >
                    <span className="font-medium text-gray-800">{u.name}</span>
                    <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-500">{u.role}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedUser && (
              <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                <label className="block text-sm font-medium text-gray-700 mb-2">Enter PIN</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 transition-colors"
                    placeholder="****"
                    autoFocus
                  />
                </div>
                {error && <p className="mt-2 text-sm text-red-600 font-medium">{error}</p>}
                
                <button
                  type="submit"
                  className="mt-6 w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors"
                >
                  Access System
                </button>
              </div>
            )}
          </form>
        </div>
        <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">Version 2.0.1 • Offline Capable</p>
        </div>
      </div>
    </div>
  );
};