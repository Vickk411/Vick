import React, { useEffect, useState } from 'react';
import { supabase, Bike, Product, Service, Order } from '../lib/supabase';
import { 
  TrendingUp, 
  Wrench, 
  Users, 
  AlertTriangle,
  ChevronRight,
  Package,
  Calendar
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <div className="bg-white/5 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-xl transition-transform hover:scale-[1.02] duration-300">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
        <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
      </div>
      <div className={cn(
        "p-3 rounded-2xl",
        color === 'orange' ? "bg-orange-500/20 text-orange-400 border border-orange-500/20" :
        color === 'blue' ? "bg-blue-500/20 text-blue-400 border border-blue-500/20" :
        color === 'indigo' ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/20" :
        "bg-red-500/20 text-red-400 border border-red-500/20"
      )}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center gap-1.5 text-xs">
        <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-emerald-400 font-bold">{trend}</span>
        <span className="text-slate-500 font-medium italic">growth trend</span>
      </div>
    )}
  </div>
);

export const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    activeServices: 0,
    totalClients: 0,
    lowStock: 0
  });
  const [recentServices, setRecentServices] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch Stats
      const { data: sales } = await supabase.from('orders').select('total');
      const { count: servicesCount } = await supabase
        .from('services')
        .select('*', { count: 'exact', head: true })
        .in('status', ['pending', 'in_progress']);
      const { count: clientsCount } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true });
      
      // Low stock check (stock < 5)
      const { data: bikes } = await supabase.from('bikes').select('stock').lt('stock', 5);
      const { data: products } = await supabase.from('products').select('stock').lt('stock', 5);

      const totalSales = sales?.reduce((acc, curr) => acc + Number(curr.total), 0) || 0;
      const lowStockCount = (bikes?.length || 0) + (products?.length || 0);

      setStats({
        totalSales,
        activeServices: servicesCount || 0,
        totalClients: clientsCount || 0,
        lowStock: lowStockCount
      });

      // 2. Fetch Recent Services
      const { data: services } = await supabase
        .from('services')
        .select(`
          id,
          description,
          status,
          created_at,
          clients (name),
          bikes (name)
        `)
        .order('created_at', { ascending: false })
        .limit(5);
      
      setRecentServices(services || []);

      // 3. Mock Chart Data (In a real app, you'd group sales by date)
      setChartData([
        { date: 'May 01', sales: 400 },
        { date: 'May 02', sales: 800 },
        { date: 'May 03', sales: 600 },
        { date: 'May 04', sales: 1200 },
        { date: 'May 05', sales: 900 },
        { date: 'May 06', sales: 1500 },
        { date: 'May 07', sales: 700 },
      ]);

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse space-y-8 p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-white/5 rounded-3xl border border-white/5" />)}
      </div>
      <div className="h-64 bg-white/5 rounded-3xl border border-white/5" />
    </div>;
  }

  return (
    <div className="space-y-10 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white italic uppercase">Operations <span className="text-orange-500">Overview</span></h2>
          <p className="text-slate-400 font-medium mt-1">Vick DirtBike Management System Phase 1.0</p>
        </div>
        <div className="flex items-center gap-3 px-5 py-2.5 bg-white/5 rounded-2xl border border-white/10 text-sm font-bold text-slate-300 backdrop-blur-md">
          <Calendar className="w-4 h-4 text-orange-500" />
          {format(new Date(), 'MMMM d, yyyy')}
        </div>
      </div>

      {/* Primary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Service Revenue" 
          value={`$${(stats.totalSales / 1000).toFixed(1)}k`} 
          icon={TrendingUp} 
          trend="+12.5%" 
          color="orange" 
        />
        <StatCard 
          title="Repairs in Queue" 
          value={stats.activeServices} 
          icon={Wrench} 
          color="blue" 
        />
        <StatCard 
          title="Active Customers" 
          value={stats.totalClients} 
          icon={Users} 
          color="indigo" 
        />
        <StatCard 
          title="Restock Alerts" 
          value={stats.lowStock.toString().padStart(2, '0')} 
          icon={AlertTriangle} 
          color="red" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-0">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-xl shadow-2xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />
          
          <div className="flex items-center justify-between mb-10 relative z-10">
            <h3 className="text-xl font-bold text-white tracking-tight italic">Revenue <span className="text-orange-500">Trends</span></h3>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-orange-500 text-black rounded-lg">Week</button>
              <button className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">Month</button>
            </div>
          </div>
          
          <div className="h-[300px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(9, 9, 11, 0.95)',
                    borderRadius: '16px', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)',
                    backdropFilter: 'blur(10px)',
                    color: '#fff'
                  }} 
                  itemStyle={{ color: '#f97316' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#f97316" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Services List */}
        <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-xl shadow-2xl flex flex-col relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-600/5 rounded-full blur-3xl pointer-events-none translate-y-1/2 -translate-x-1/2" />
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h3 className="text-xl font-bold text-white tracking-tight">Active <span className="text-blue-400">Queue</span></h3>
            <button className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">Lab View</button>
          </div>
          
          <div className="space-y-5 flex-1 relative z-10">
            {recentServices.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-3 opacity-30">
                <Wrench className="w-12 h-12" />
                <p className="text-sm font-bold uppercase tracking-widest">No active units</p>
              </div>
            ) : (
              recentServices.map((service) => (
                <div key={service.id} className="flex items-center justify-between p-4 rounded-[1.25rem] bg-white/5 border border-white/5 hover:border-white/10 transition-all group cursor-pointer hover:bg-white/10">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={cn(
                      "w-11 h-11 rounded-xl flex items-center justify-center transition-all shadow-lg",
                      service.status === 'completed' 
                        ? "bg-emerald-500/20 text-emerald-400 shadow-emerald-500/10" 
                        : "bg-orange-500/20 text-orange-400 shadow-orange-500/10"
                    )}>
                      <Wrench className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-100 truncate tracking-tight">
                        {service.clients?.name} <span className="text-slate-500 text-xs font-medium">/</span> {service.bikes?.name}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tighter truncate mt-0.5">{service.description || 'Routine Inspection'}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-slate-400 transition-colors" />
                </div>
              ))
            )}
          </div>
          
          {recentServices.length > 0 && (
            <div className="mt-8 pt-6 border-t border-white/5 relative z-10">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                <span>Operational Live Update</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
