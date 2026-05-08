import React, { useEffect, useState } from 'react';
import { supabase, Client } from '../lib/supabase';
import { Plus, Search, Mail, Phone, User as UserIcon, Edit2, Trash2, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { cn } from '../lib/utils';

export const ClientsList = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentClient, setCurrentClient] = useState<Partial<Client>>({});

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('clients').select('*').order('name');
      if (error) throw error;
      setClients(data || []);
    } catch (err) {
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (currentClient.id) {
        const { error } = await supabase.from('clients').update(currentClient).eq('id', currentClient.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('clients').insert([currentClient]);
        if (error) throw error;
      }
      setIsModalOpen(false);
      fetchClients();
    } catch (err) {
      console.error('Error saving client:', err);
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white italic uppercase">Customer <span className="text-orange-500">Registry</span></h2>
          <p className="text-slate-400 font-medium">Track and manage your high-performance clients.</p>
        </div>
        <button 
          onClick={() => { setCurrentClient({}); setIsModalOpen(true); }}
          className="bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest py-3.5 px-7 rounded-2xl transition-all shadow-xl shadow-orange-500/20 flex items-center gap-3 group active:scale-95"
        >
          <Plus className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
          <span>New Client Entry</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        <div className="md:col-span-full mb-4">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-orange-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search registry by name, verified ID, or contact..." 
              className="w-full pl-14 pr-6 py-4 bg-white/5 border border-white/5 rounded-3xl backdrop-blur-md shadow-2xl outline-none focus:border-white/10 focus:bg-white/10 text-white placeholder-slate-600 transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          [...Array(8)].map((_, i) => (
            <div key={i} className="h-56 bg-white/5 rounded-[2.5rem] animate-pulse border border-white/5" />
          ))
        ) : filteredClients.length === 0 ? (
          <div className="col-span-full py-24 bg-white/5 border border-dashed border-white/10 rounded-[3rem] text-center">
            <UserIcon className="w-16 h-16 mx-auto mb-6 text-slate-700 opacity-30" strokeWidth={1} />
            <p className="font-bold text-xl text-slate-300 uppercase tracking-widest italic">No matching records</p>
            <p className="text-slate-500 mt-2 text-sm">Expand search parameters or create a new entry.</p>
          </div>
        ) : (
          filteredClients.map((client) => (
            <motion.div 
              layout
              key={client.id}
              className="bg-white/5 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/5 hover:border-white/10 shadow-2xl transition-all group relative overflow-hidden flex flex-col items-center text-center"
            >
              <div className="absolute top-0 right-0 p-5 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                <button 
                  onClick={() => { setCurrentClient(client); setIsModalOpen(true); }}
                  className="p-3 text-slate-600 hover:text-white bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="w-20 h-20 bg-gradient-to-tr from-zinc-800 to-zinc-700 rounded-3xl flex items-center justify-center text-white font-black text-3xl mb-6 shadow-2xl border border-white/10 relative overflow-hidden group-hover:rotate-3 transition-transform">
                <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                {client.name[0]}
              </div>
              
              <h3 className="font-black text-white text-xl mb-6 tracking-tight italic uppercase">{client.name}</h3>
              
              <div className="space-y-3 w-full">
                <div className="flex items-center gap-3 text-xs font-bold text-slate-400 bg-white/5 p-3 rounded-2xl border border-white/5">
                  <Mail className="w-4 h-4 text-orange-500/50" />
                  <span className="truncate">{client.email || 'NO_EMAIL_ON_FILE'}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-slate-400 bg-white/5 p-3 rounded-2xl border border-white/5">
                  <Phone className="w-4 h-4 text-orange-500/50" />
                  <span className="tracking-tighter">{client.phone || 'NO_PHONELINK'}</span>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/5 w-full">
                <div className="flex justify-between items-center px-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Active Client</span>
                  </div>
                  <ChevronRight className="w-3 h-3 text-slate-700" />
                </div>
              </div>
            </motion.div>
          ))
        )}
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
              className="relative w-full max-w-md bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-2xl p-10"
            >
              <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8">
                {currentClient.id ? 'Edit' : 'Enroll'} <span className="text-orange-500">Member</span>
              </h3>
              
              <form onSubmit={handleSave} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity Name</label>
                  <input 
                    required 
                    type="text" 
                    className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                    value={currentClient.name || ''}
                    placeholder="Full identity"
                    onChange={e => setCurrentClient({...currentClient, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Communication Link (Email)</label>
                  <input 
                    type="email" 
                    className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                    value={currentClient.email || ''}
                    placeholder="Email routing"
                    onChange={e => setCurrentClient({...currentClient, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Vox frequency (Phone)</label>
                  <input 
                    type="tel" 
                    className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                    value={currentClient.phone || ''}
                    placeholder="Mobile frequency"
                    onChange={e => setCurrentClient({...currentClient, phone: e.target.value})}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 text-[10px] font-black uppercase text-slate-500 hover:text-white transition-colors bg-white/5 border border-white/5 rounded-2xl"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-orange-500 text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-orange-400 transition-all shadow-xl shadow-orange-500/20 active:scale-95"
                  >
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
