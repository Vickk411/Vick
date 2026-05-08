import React, { useEffect, useState } from 'react';
import { supabase, Product } from '../lib/supabase';
import { Plus, Search, Filter, Edit2, Trash2, Box, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { cn } from '../lib/utils';

export const Inventory = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product>>({});

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('products').select('*').order('name');
      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentProduct.id) {
        const { error } = await supabase.from('products').update(currentProduct).eq('id', currentProduct.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert([currentProduct]);
        if (error) throw error;
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error('Error saving item:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this item from inventory?')) return;
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      fetchProducts();
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white italic uppercase">Storage <span className="text-orange-500">Bay</span></h2>
          <p className="text-slate-400 font-medium">Accessories, spare parts, and retail items.</p>
        </div>
        <button 
          onClick={() => { setCurrentProduct({}); setIsModalOpen(true); }}
          className="flex items-center gap-3 bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest py-3 px-6 rounded-2xl transition-all shadow-xl shadow-orange-500/20 active:scale-95 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          <span>New Serialized Item</span>
        </button>
      </div>

      <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl">
        <div className="p-6 border-b border-white/5">
          <div className="relative max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-orange-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search components by SKU or name..." 
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/5 rounded-2xl text-sm text-white placeholder-slate-600 outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-8">
          {loading ? (
            [...Array(6)].map((_, i) => <div key={i} className="h-28 bg-white/5 rounded-3xl animate-pulse border border-white/5" />)
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full py-16 text-center">
              <Box className="w-16 h-16 mx-auto mb-5 text-slate-700 opacity-30" strokeWidth={1} />
              <p className="text-sm font-bold uppercase tracking-widest text-slate-600">No components detected in inventory</p>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <div key={product.id} className="p-5 bg-white/5 backdrop-blur-md rounded-3xl border border-white/5 hover:border-white/10 transition-all group flex items-center justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner group-hover:scale-105 transition-transform border border-white/5">
                    <Tag className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-100 tracking-tight truncate">{product.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded-lg border border-white/5">{product.category || 'GEAR'}</span>
                      <span className="text-lg font-black text-orange-500 italic tracking-tighter ml-1">${product.price}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <span className={cn(
                    "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                    product.stock < 10 
                      ? "bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_-2px_rgba(239,68,68,0.2)]" 
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  )}>
                    {product.stock} LVL
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => { setCurrentProduct(product); setIsModalOpen(true); }} className="p-2 text-slate-600 hover:text-white transition-colors bg-white/5 rounded-xl border border-white/5">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(product.id)} className="p-2 text-slate-600 hover:text-rose-500 transition-colors bg-white/5 rounded-xl border border-white/5">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 30 }} className="relative w-full max-w-md bg-white/5 backdrop-blur-3xl rounded-[2.5rem] border border-white/10 shadow-2xl p-10">
              <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8">
                {currentProduct.id ? 'Modify' : 'Enroll'} <span className="text-orange-500">Asset</span>
              </h3>
              <form onSubmit={handleSave} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Asset Name</label>
                  <input required type="text" className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium" value={currentProduct.name || ''} onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Sector / Type</label>
                    <input type="text" className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium" value={currentProduct.category || ''} onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Credit Units</label>
                    <input required type="number" step="0.01" className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium" value={currentProduct.price || ''} onChange={e => setCurrentProduct({...currentProduct, price: Number(e.target.value)})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Hangar Quantity</label>
                  <input required type="number" className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium" value={currentProduct.stock || 0} onChange={e => setCurrentProduct({...currentProduct, stock: Number(e.target.value)})} />
                </div>
                <div className="flex gap-4 mt-8">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 px-6 bg-white/5 text-slate-400 font-bold uppercase tracking-widest text-[10px] border border-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                    Abort
                  </button>
                  <button type="submit" className="flex-1 py-4 px-6 bg-orange-500 text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-orange-400 transition-all shadow-xl shadow-orange-500/20 active:scale-95">
                    Authorize Entry
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
