import React, { useEffect, useState } from 'react';
import { supabase, Bike } from '../lib/supabase';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Package, 
  AlertCircle, 
  ChevronRight,
  Bike as BikeIcon 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const BikesList = () => {
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentBike, setCurrentBike] = useState<Partial<Bike>>({});

  useEffect(() => {
    fetchBikes();
  }, []);

  const fetchBikes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('bikes').select('*').order('name');
      if (error) throw error;
      setBikes(data || []);
    } catch (err) {
      console.error('Error fetching bikes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentBike.id) {
        const { error } = await supabase.from('bikes').update(currentBike).eq('id', currentBike.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('bikes').insert([currentBike]);
        if (error) throw error;
      }
      setIsModalOpen(false);
      fetchBikes();
    } catch (err) {
      console.error('Error saving bike:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this bike?')) return;
    try {
      const { error } = await supabase.from('bikes').delete().eq('id', id);
      if (error) throw error;
      fetchBikes();
    } catch (err) {
      console.error('Error deleting bike:', err);
    }
  };

  const filteredBikes = bikes.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.brand?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white italic uppercase">Showroom <span className="text-orange-500">Fleet</span></h2>
          <p className="text-slate-400 font-medium">Bikes currently in stock or on floor.</p>
        </div>
        <button 
          onClick={() => { setCurrentBike({}); setIsModalOpen(true); }}
          className="bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest py-3 px-6 rounded-2xl transition-all shadow-xl shadow-orange-500/20 flex items-center gap-3 active:scale-95 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          <span>Add New Unit</span>
        </button>
      </div>

      <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex flex-col md:flex-row gap-6">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-orange-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search fleet by specs..." 
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/5 rounded-2xl text-sm text-white placeholder-slate-600 outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="px-6 py-3 bg-white/5 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-3 active:scale-95">
            <Filter className="w-4 h-4" />
            <span>Refine List</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <th className="px-8 py-5">Vehicle Designation</th>
                <th className="px-8 py-5">Technical Specs</th>
                <th className="px-8 py-5">MSRP</th>
                <th className="px-8 py-5">Stock Level</th>
                <th className="px-8 py-5 text-right">Ops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-50">
                      <div className="w-10 h-10 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
                      <span className="text-xs font-black uppercase tracking-widest text-slate-400">Scanning Hangar...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredBikes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-24 text-center">
                    <Package className="w-16 h-16 mx-auto mb-5 text-slate-700 font-thin" strokeWidth={1} />
                    <p className="text-sm font-bold uppercase tracking-widest text-slate-600">No units detected in sector</p>
                  </td>
                </tr>
              ) : (
                filteredBikes.map((bike) => (
                  <tr key={bike.id} className="hover:bg-white/5 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-slate-600 group-hover:text-orange-500 transition-colors border border-white/5 group-hover:border-orange-500/20">
                          <BikeIcon className="w-7 h-7" />
                        </div>
                        <div>
                          <span className="font-bold text-white tracking-tight text-lg">{bike.name}</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live Asset</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-300">{bike.brand || 'VICK CUSTOM'}</span>
                        <span className="text-[10px] uppercase font-black tracking-widest text-slate-600 mt-0.5">{bike.model || 'STOCK'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col items-start">
                        <span className="text-xs text-slate-500 font-bold uppercase tracking-tighter mb-1">Price Unit</span>
                        <span className="text-lg font-black text-white italic tracking-tighter">${bike.price.toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2",
                          bike.stock <= 2 
                            ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        )}>
                          {bike.stock <= 2 && <div className="w-1 h-1 bg-red-400 rounded-full animate-ping" />}
                          {bike.stock} units
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-3 translate-x-2 group-hover:translate-x-0 transition-transform">
                        <button 
                          onClick={() => { setCurrentBike(bike); setIsModalOpen(true); }}
                          className="p-3 text-slate-600 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(bike.id)}
                          className="p-3 text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-xl bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.5)] overflow-hidden"
            >
              <form onSubmit={handleSave} className="p-10">
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">
                    {currentBike.id ? 'Refit' : 'Deploy'} <span className="text-orange-500">Unit</span>
                  </h3>
                  <div className="text-[10px] font-black uppercase text-slate-600 tracking-widest px-3 py-1 bg-white/5 rounded-lg border border-white/5 font-sans">
                    System Asset V2
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Asset Designation</label>
                    <input 
                      required 
                      type="text" 
                      className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                      value={currentBike.name || ''}
                      placeholder="e.g. CRF450R Factory Edition"
                      onChange={e => setCurrentBike({...currentBike, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Manufacturer</label>
                    <input 
                      type="text" 
                      className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                      value={currentBike.brand || ''}
                      placeholder="Honda"
                      onChange={e => setCurrentBike({...currentBike, brand: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Model Year/Ref</label>
                    <input 
                      type="text" 
                      className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                      value={currentBike.model || ''}
                      placeholder="2024 XR"
                      onChange={e => setCurrentBike({...currentBike, model: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Market Price ($)</label>
                    <input 
                      required 
                      type="number" 
                      className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                      value={currentBike.price || ''}
                      onChange={e => setCurrentBike({...currentBike, price: Number(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Stock Quantity</label>
                    <input 
                      required 
                      type="number" 
                      className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                      value={currentBike.stock || 0}
                      onChange={e => setCurrentBike({...currentBike, stock: Number(e.target.value)})}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 px-6 bg-white/5 text-slate-400 font-bold uppercase tracking-widest text-[10px] border border-white/5 rounded-2xl hover:bg-white/10 transition-colors active:scale-95"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 px-6 bg-orange-500 text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-orange-400 transition-all shadow-xl shadow-orange-500/20 active:scale-95"
                  >
                    Commit Changes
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
