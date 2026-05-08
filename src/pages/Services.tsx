import React, { useEffect, useState } from 'react';
import { supabase, Service, Client, Bike } from '../lib/supabase';
import { Plus, Wrench, Clock, CheckCircle2, AlertCircle, ChevronRight, User, Bike as BikeIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

export const Services = () => {
  const [services, setServices] = useState<any[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentService, setCurrentService] = useState<Partial<Service>>({
    status: 'pending'
  });

  useEffect(() => {
    fetchServicesData();
  }, []);

  const fetchServicesData = async () => {
    try {
      setLoading(true);
      const [servicesRes, clientsRes, bikesRes] = await Promise.all([
        supabase.from('services').select('*, clients(name), bikes(name)').order('created_at', { ascending: false }),
        supabase.from('clients').select('*'),
        supabase.from('bikes').select('*')
      ]);

      setServices(servicesRes.data || []);
      setClients(clientsRes.data || []);
      setBikes(bikesRes.data || []);
    } catch (err) {
      console.error('Error fetching services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('services')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
      fetchServicesData();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('services').insert([currentService]);
      if (error) throw error;
      setIsModalOpen(false);
      fetchServicesData();
    } catch (err) {
      console.error('Error creating service:', err);
    }
  };

  const statusColors = {
    pending: 'bg-white/5 text-slate-500 border-white/5',
    in_progress: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
  };

  const StatusIcon = ({ status }: { status: string }) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />;
      case 'in_progress': return <Clock className="w-4 h-4 animate-pulse" />;
      default: return <AlertCircle className="w-4 h-4 opacity-50" />;
    }
  };

  return (
    <div className="space-y-10 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white italic uppercase">Workshop <span className="text-orange-500">Bay</span></h2>
          <p className="text-slate-400 font-medium">Monitoring active refits and technical diagnostics.</p>
        </div>
        <button 
          onClick={() => { setCurrentService({ status: 'pending' }); setIsModalOpen(true); }}
          className="bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest py-3.5 px-7 rounded-2xl transition-all shadow-xl shadow-orange-500/20 flex items-center gap-3 group active:scale-95"
        >
          <Plus className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
          <span>Initiate Job Order</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          [...Array(5)].map((_, i) => <div key={i} className="h-28 bg-white/5 rounded-3xl animate-pulse border border-white/5 shadow-2xl" />)
        ) : services.length === 0 ? (
          <div className="bg-white/5 border-2 border-dashed border-white/10 rounded-[3rem] py-24 text-center">
            <Wrench className="w-16 h-16 mx-auto mb-6 text-slate-700 opacity-30" strokeWidth={1} />
            <p className="font-bold text-xl text-slate-300 uppercase tracking-widest italic tracking-wider">Hangar Bay Empty</p>
            <p className="text-slate-500 mt-2 text-sm">All units currently deployed and operational.</p>
          </div>
        ) : (
          services.map((job) => (
            <motion.div 
              layout
              key={job.id}
              className="bg-white/5 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-8 group hover:border-white/10 transition-all"
            >
              <div className="flex items-start gap-6 flex-1 min-w-0">
                <div className={cn(
                  "p-5 rounded-2xl shrink-0 border transition-transform group-hover:scale-105 duration-500 shadow-2xl",
                  job.status === 'pending' ? 'bg-white/5 border-white/5 text-slate-600' :
                  job.status === 'in_progress' ? 'bg-orange-500/10 border-orange-500/20 text-orange-500' :
                  'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                )}>
                  <Wrench className="w-7 h-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h3 className="font-black text-white text-xl uppercase tracking-tight italic">
                      {job.clients?.name} <span className="text-slate-500 mx-1">/</span> <span className="text-orange-500">{job.bikes?.name}</span>
                    </h3>
                    <div className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border",
                      statusColors[job.status as keyof typeof statusColors]
                    )}>
                      <StatusIcon status={job.status} />
                      {job.status.replace('_', ' ')}
                    </div>
                  </div>
                  <p className="text-slate-400 font-medium text-sm line-clamp-2 italic">{job.description || 'System diagnostic and structural recalibration.'}</p>
                  <div className="flex items-center gap-6 mt-4">
                    <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-xl border border-white/5">
                      <Clock className="w-3.5 h-3.5 text-orange-500/50" />
                      {format(new Date(job.created_at), 'MMM dd, HH:mm')}
                    </div>
                    {job.cost && (
                      <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-white/5 border border-white/5">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Quote</span>
                        <span className="text-sm font-black text-white italic tracking-tighter shadow-orange-500/50">
                          ${job.cost}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {job.status === 'pending' && (
                  <button 
                    onClick={() => handleUpdateStatus(job.id, 'in_progress')}
                    className="px-6 py-3 bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-xl shadow-orange-500/20 active:scale-95 shadow-lg flex items-center gap-2"
                  >
                    <span>Authorize</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
                {job.status === 'in_progress' && (
                  <button 
                    onClick={() => handleUpdateStatus(job.id, 'completed')}
                    className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-xl shadow-emerald-500/20 active:scale-95 shadow-lg flex items-center gap-2"
                  >
                    <span>Finalize</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
                <button className="p-4 text-slate-600 hover:text-white bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all">
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 30 }} className="relative w-full max-w-lg bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] shadow-2xl p-10">
              <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-8 shadow-orange-500/20">
                Log New <span className="text-orange-500">Job Order</span>
              </h3>
              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Client Identification</label>
                    <div className="relative">
                      <select 
                        required 
                        className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none appearance-none focus:border-white/10 focus:bg-white/10 transition-all font-medium text-sm"
                        value={currentService.client_id || ''}
                        onChange={e => setCurrentService({...currentService, client_id: e.target.value})}
                      >
                        <option value="" className="bg-zinc-900">Search clients...</option>
                        {clients.map(c => <option key={c.id} value={c.id} className="bg-zinc-900">{c.name}</option>)}
                      </select>
                      <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">System Asset (Bike)</label>
                    <div className="relative">
                      <select 
                        required 
                        className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none appearance-none focus:border-white/10 focus:bg-white/10 transition-all font-medium text-sm"
                        value={currentService.bike_id || ''}
                        onChange={e => setCurrentService({...currentService, bike_id: e.target.value})}
                      >
                        <option value="" className="bg-zinc-900">Search bikes...</option>
                        {bikes.map(b => <option key={b.id} value={b.id} className="bg-zinc-900">{b.name}</option>)}
                      </select>
                      <BikeIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Refit Specifications</label>
                  <textarea 
                    rows={3}
                    className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium text-sm resize-none italic"
                    placeholder="Enter technical details and refit requirements..."
                    value={currentService.description || ''}
                    onChange={e => setCurrentService({...currentService, description: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Budget Allocation ($)</label>
                  <input 
                    type="number" 
                    className="w-full px-5 py-4 bg-white/5 border border-white/5 rounded-2xl text-white outline-none focus:border-white/10 focus:bg-white/10 transition-all font-medium"
                    placeholder="Estimated credit units"
                    value={currentService.cost || ''}
                    onChange={e => setCurrentService({...currentService, cost: Number(e.target.value)})}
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
                    Confirm Job Order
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
