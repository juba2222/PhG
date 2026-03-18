import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Layout from './components/Layout';
import { 
  Activity, 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  ArrowUpRight, 
  Zap,
  PackageCheck,
  ClipboardList
} from 'lucide-react';

const Dashboard = () => (
  <Layout>
    <div className="space-y-10">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Main Dashboard</h1>
          <p className="text-slate-500 mt-2 font-medium">Welcome back, <span className="text-primary font-bold">Gaza Hope Pharmacy</span> admin.</p>
        </div>
        <div className="flex items-center gap-3">
           <button className="btn-ui btn-ui-secondary gap-2 h-12 shadow-sm rounded-xl">
             <ClipboardList size={18} /> Export Reports
           </button>
           <button className="btn-ui btn-ui-primary gap-2 h-12 shadow-lg rounded-xl shadow-primary/30">
             <Zap size={18} fill="currentColor" /> Quick Action
           </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: 'Daily Revenue', value: '$4,281.50', trend: '+12.5%', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Total Sales', value: '142', trend: '+8.2%', icon: ShoppingBag, color: 'text-primary', bg: 'bg-primary/5' },
          { label: 'New Customers', value: '28', trend: '+14.1%', icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-50' },
          { label: 'Inventory Alert', value: '12', trend: '-2 units', icon: PackageCheck, color: 'text-orange-500', bg: 'bg-orange-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white border p-6 rounded-[2rem] shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-32 h-32 ${stat.bg} blur-3xl opacity-50 transform translate-x-12 -translate-y-12 transition-transform duration-500 group-hover:scale-150`} />
            <div className="flex items-start justify-between relative z-10">
              <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl border border-slate-100 group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} className="stroke-[2.5]" />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-black uppercase text-emerald-500 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                {stat.trend} <ArrowUpRight size={10} />
              </div>
            </div>
            <div className="mt-8 relative z-10">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1 tracking-tighter">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Chart Placeholder */}
        <div className="xl:col-span-2 bg-white border p-10 rounded-[2.5rem] shadow-sm flex flex-col min-h-[500px] overflow-hidden group">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3"><Activity className="text-primary"/> Performance Analytics</h3>
              <p className="text-xs text-slate-400 mt-1 font-bold uppercase tracking-widest">Real-time revenue & sales volume monitoring</p>
            </div>
            <div className="flex gap-2">
               <button className="px-4 py-1.5 text-[10px] font-black uppercase bg-primary text-white rounded-lg">Revenue</button>
               <button className="px-4 py-1.5 text-[10px] font-black uppercase bg-slate-50 text-slate-400 rounded-lg">Volume</button>
            </div>
          </div>
          <div className="flex-1 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-center p-12 text-center group-hover:bg-slate-100/50 transition-colors">
            <div className="space-y-4 max-w-sm">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto animate-pulse">
                    <TrendingUp size={32} />
                </div>
                <h4 className="text-lg font-bold text-slate-800">Operational Trial Mode</h4>
                <p className="text-sm text-slate-400 leading-relaxed font-medium">Detailed charts will unlock after your first batch upload and 24h of data collection. Start by adding stock.</p>
                <button className="text-primary font-black border-b-2 border-primary/20 pb-1 text-sm hover:border-primary transition-all">Onboarding Guide →</button>
            </div>
          </div>
        </div>

        {/* Action Widgets */}
        <div className="space-y-6">
           <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group h-full flex flex-col justify-between">
              <div className="absolute inset-0 bg-primary/20 blur-[120px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
              <div>
                <LogoIcon />
                <h3 className="text-2xl font-black mt-6 tracking-tight">Cloud Migration</h3>
                <p className="text-slate-500 mt-2 text-sm leading-relaxed font-medium">Sync your local IndexedDB stock with our global Supabase instance for real-time fleet management.</p>
              </div>
              <div className="mt-12 space-y-3">
                 <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[65%]" />
                 </div>
                 <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                    <span>Sync Progress</span>
                    <span>65%</span>
                 </div>
              </div>
              <button className="w-full h-14 bg-white/5 hover:bg-white/10 rounded-2xl mt-8 font-black uppercase tracking-widest text-xs border border-white/10 transition-all">Optimize Database</button>
           </div>
        </div>
      </div>
    </div>
  </Layout>
);

const LogoIcon = () => (
    <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/30">
        <Zap size={24} fill="white" className="text-white" />
    </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, isLoading } = useAuth();
  
  if (isLoading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-50 gap-6">
        <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center relative">
            <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-[2rem] animate-spin" />
            <Zap size={32} className="text-primary fill-primary" />
        </div>
        <div className="text-center">
            <h2 className="text-xl font-black text-slate-800 animate-pulse">Initializing PharmaFlow</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">Connecting Secure Node...</p>
        </div>
    </div>
  );
  if (!session) return <Navigate to="/login" />;
  
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" containerClassName="toast-ui" />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<div className="h-screen flex items-center justify-center bg-slate-50 text-slate-400">Registration Page (Trial Onboarding)</div>} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/pos" element={
            <ProtectedRoute>
              <POS />
            </ProtectedRoute>
          } />
          
          <Route path="/inventory" element={
            <ProtectedRoute>
              <Inventory />
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
