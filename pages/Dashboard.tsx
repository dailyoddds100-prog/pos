import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { getSales } from '../services/db';
import { Sale } from '../types';
import { useApp } from '../contexts/AppContext';
import { getSalesInsights } from '../services/geminiService';
import { Sparkles, TrendingUp, DollarSign, Package } from 'lucide-react';

export const Dashboard = () => {
  const { products } = useApp();
  const [sales, setSales] = useState<Sale[]>([]);
  const [insight, setInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
    getSales().then(setSales);
  }, []);

  const totalRevenue = sales.reduce((acc, sale) => acc + sale.totalAmount, 0);
  const totalTransactions = sales.length;
  
  // Prepare data for chart (Last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const chartData = last7Days.map(date => {
    const daySales = sales.filter(s => new Date(s.timestamp).toISOString().split('T')[0] === date);
    return {
      date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      revenue: daySales.reduce((acc, s) => acc + s.totalAmount, 0),
    };
  });

  const askAI = async () => {
    setLoadingInsight(true);
    const result = await getSalesInsights(sales, products, "Analyze my sales performance and suggest improvements for Double Sam Supermarket.");
    setInsight(result);
    setLoadingInsight(false);
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                    <DollarSign size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Total Revenue</p>
                    <h3 className="text-2xl font-bold text-gray-900">₦{totalRevenue.toFixed(2)}</h3>
                </div>
            </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <TrendingUp size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Transactions</p>
                    <h3 className="text-2xl font-bold text-gray-900">{totalTransactions}</h3>
                </div>
            </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
                    <Package size={24} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Low Stock Items</p>
                    <h3 className="text-2xl font-bold text-gray-900">{products.filter(p => p.stock < 10).length}</h3>
                </div>
            </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Weekly Revenue</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₦${value}`} />
                <Tooltip 
                    cursor={{fill: '#f0f9ff'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [`₦${value}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Assistant Section */}
        <div className="bg-gradient-to-br from-indigo-900 to-brand-900 p-6 rounded-xl shadow-lg text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          
          <div className="flex items-center gap-2 mb-4 relative z-10">
            <Sparkles className="text-yellow-400" />
            <h3 className="text-lg font-bold">Smart Assistant</h3>
          </div>
          
          <div className="bg-white/10 rounded-lg p-4 h-64 overflow-y-auto mb-4 text-sm leading-relaxed backdrop-blur-sm relative z-10">
             {loadingInsight ? (
                 <div className="flex items-center justify-center h-full gap-2">
                     <span className="animate-pulse">Analyzing sales data...</span>
                 </div>
             ) : (
                 insight || "Click below to get daily insights and business recommendations based on your real-time sales data."
             )}
          </div>

          <button 
            onClick={askAI}
            disabled={loadingInsight}
            className="w-full py-3 bg-white text-brand-900 font-bold rounded-lg hover:bg-gray-50 transition-colors relative z-10 disabled:opacity-70"
          >
            Generate Daily Report
          </button>
        </div>
      </div>
    </div>
  );
};