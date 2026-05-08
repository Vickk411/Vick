import React, { useEffect, useState } from 'react';
import { supabase, Order, Client, Product, OrderItem } from '../lib/supabase';
import { Plus, ShoppingCart, Search, User, Package, Calendar, ChevronRight, X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

export const Orders = () => {
  const { appUser } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchOrdersData();
  }, []);

  const fetchOrdersData = async () => {
    try {
      setLoading(true);
      const [ordersRes, clientsRes, productsRes] = await Promise.all([
        supabase.from('orders').select('*, clients(name), users(name)').order('created_at', { ascending: false }),
        supabase.from('clients').select('*'),
        supabase.from('products').select('*')
      ]);

      setOrders(ordersRes.data || []);
      setClients(clientsRes.data || []);
      setProducts(productsRes.data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const total = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const handleSubmitOrder = async () => {
    if (!selectedClientId || cart.length === 0) return;
    
    try {
      // 1. Create Order
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([{
          client_id: selectedClientId,
          user_id: appUser?.id,
          total: total
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items
      const orderItems = cart.map(item => ({
        order_id: orderData.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      // 3. Update Stock (Simplified - in prod use a Postgres Function or Trigger)
      for (const item of cart) {
        await supabase
          .from('products')
          .update({ stock: item.product.stock - item.quantity })
          .eq('id', item.product.id);
      }

      setIsModalOpen(false);
      setCart([]);
      setSelectedClientId('');
      fetchOrdersData();
    } catch (err) {
      console.error('Error submitting order:', err);
    }
  };

  return (
    <div className="space-y-10 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white italic uppercase">Audit <span className="text-orange-500">Ledger</span></h2>
          <p className="text-slate-400 font-medium">History of customer purchases and total shop revenue.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest py-3.5 px-7 rounded-2xl transition-all shadow-xl shadow-orange-500/20 flex items-center gap-3 group active:scale-95"
        >
          <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span>Universal Checkout</span>
        </button>
      </div>

      <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <div className="relative max-w-sm group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-orange-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search ledger by client or ID SKU..." 
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/5 rounded-2xl text-sm text-white placeholder-slate-600 outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5">
                <th className="px-8 py-5">Timestamp / ID</th>
                <th className="px-8 py-5">Merchant / Client</th>
                <th className="px-8 py-5">Authorized Operator</th>
                <th className="px-8 py-5">Total Credit</th>
                <th className="px-8 py-5 text-right">Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                [...Array(5)].map((_, i) => <tr key={i} className="h-20 animate-pulse bg-white/5" />)
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <ShoppingCart className="w-16 h-16 mx-auto mb-5 text-slate-700 opacity-30" strokeWidth={1} />
                    <p className="text-sm font-bold uppercase tracking-widest text-slate-600 italic">No transactional logs detected</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/5 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-white italic">{format(new Date(order.created_at), 'dd MMM yyyy')}</span>
                        <span className="text-[10px] font-black text-slate-500 tracking-widest uppercase mt-0.5">{order.id.slice(0, 8)}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-black text-orange-500 group-hover:scale-110 transition-transform">
                          {order.clients?.name?.[0]}
                        </div>
                        <span className="font-bold text-slate-300 tracking-tight uppercase">{order.clients?.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-slate-600" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{order.users?.name || 'VICK_CORE'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-lg font-black text-white italic tracking-tighter">${Number(order.total).toLocaleString()}</span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button className="p-3 text-slate-600 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all">
                        <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Order Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 30 }} 
              className="relative w-full max-w-5xl bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-2xl flex flex-col md:flex-row h-[85vh] overflow-hidden"
            >
              {/* Product Selection */}
              <div className="flex-1 p-10 border-r border-white/5 overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Inventory <span className="text-orange-500">Manifest</span></h3>
                  <div className="relative group min-w-[240px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within:text-orange-500 transition-colors" />
                    <input type="text" placeholder="Scanning inventory..." className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/5 rounded-2xl text-xs text-white placeholder-slate-600 outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {products.map(p => (
                    <button 
                      key={p.id}
                      disabled={p.stock <= 0}
                      onClick={() => addToCart(p)}
                      className="p-5 bg-white/5 rounded-[2rem] border border-white/5 text-left hover:border-orange-500 transition-all group disabled:opacity-30 disabled:grayscale"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded-lg border border-white/5">{p.category || 'ASSET'}</span>
                        <span className="text-lg font-black text-white italic tracking-tighter">${p.price}</span>
                      </div>
                      <h4 className="font-bold text-slate-300 group-hover:text-orange-500 transition-colors uppercase leading-tight tracking-tight">{p.name}</h4>
                      <div className="flex items-center gap-2 mt-4">
                        <div className={cn("w-1.5 h-1.5 rounded-full", p.stock > 0 ? 'bg-emerald-500' : 'bg-rose-500')} />
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{p.stock} Units Available</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cart Summary */}
              <div className="w-full md:w-[380px] bg-white/5 backdrop-blur-2xl p-10 flex flex-col border-l border-white/5">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-2xl bg-orange-500 flex items-center justify-center text-black shadow-lg shadow-orange-500/20">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Checkout <span className="text-orange-500">Summary</span></h3>
                </div>
                
                <div className="mb-8 space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Universal Customer ID</label>
                  <div className="relative">
                    <select 
                      required 
                      className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-sm text-white font-bold outline-none appearance-none focus:border-white/10 focus:bg-white/10 transition-all font-sans"
                      value={selectedClientId}
                      onChange={e => setSelectedClientId(e.target.value)}
                    >
                      <option value="" className="bg-zinc-950">SELECT CITIZEN</option>
                      {clients.map(c => <option key={c.id} value={c.id} className="bg-zinc-950">{c.name.toUpperCase()}</option>)}
                    </select>
                    <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" />
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto mb-8 custom-scrollbar px-1">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-700 opacity-40">
                      <div className="w-16 h-16 border-2 border-dashed border-slate-700 rounded-full flex items-center justify-center mb-4">
                        <ShoppingCart className="w-7 h-7" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest">Cart is empty</p>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.product.id} className="bg-white/5 p-4 rounded-3xl border border-white/5 flex items-center justify-between gap-4 group hover:bg-white/10 transition-colors">
                        <div className="min-w-0">
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 truncate">{item.product.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-white">x{item.quantity}</span>
                            <span className="text-orange-500 font-black text-xs italic">${(item.product.price * item.quantity).toLocaleString()}</span>
                          </div>
                        </div>
                        <button onClick={() => removeFromCart(item.product.id)} className="p-2.5 text-slate-600 hover:text-rose-500 bg-white/5 hover:bg-white/10 rounded-2xl transition-all scale-0 group-hover:scale-100">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-8 border-t border-white/10 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Taxes and Duties</span>
                    <span className="text-xs font-black text-slate-500 italic">$0.00</span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Total Payload</span>
                      <span className="text-3xl font-black text-white italic tracking-tighter">${total.toLocaleString()}</span>
                    </div>
                    <button 
                      onClick={handleSubmitOrder}
                      disabled={!selectedClientId || cart.length === 0}
                      className="h-16 w-32 bg-orange-500 text-black font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl shadow-orange-500/20 active:scale-95 transition-all disabled:opacity-20 disabled:grayscale flex items-center justify-center gap-2"
                    >
                      <span>Commit</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
