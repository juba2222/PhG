import React, { useEffect, useState } from 'react';
import { db, type Product, type Batch } from '../services/db';
import Layout from '../components/Layout';
import { 
  Package, 
  AlertTriangle, 
  Filter, 
  Plus, 
  Search,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
  TrendingDown,
  Zap
} from 'lucide-react';

const Inventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const p = await db.products.toArray();
      const b = await db.batches.toArray();
      setProducts(p);
      setBatches(b);
    };
    fetchData();
  }, []);

  return (
    <Layout>
      <div className="space-y-10">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
                <div className="p-3 bg-primary/10 text-primary rounded-2xl border border-primary/20">
                    <Package size={24} />
                </div>
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Stock Repository</h1>
            </div>
            <p className="text-slate-400 font-medium ml-1">Universal stock management for <span className="text-primary font-bold">Gaza Hope Pharmacy</span></p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="relative group flex-1 md:flex-none">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
                <input 
                    type="text" 
                    placeholder="Fast Search SKU..." 
                    className="h-14 bg-white border-2 border-slate-100 rounded-2xl pl-12 pr-6 text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all w-full md:w-80"
                />
             </div>
             <button className="h-14 bg-primary text-white rounded-2xl px-8 flex items-center gap-3 shadow-xl shadow-primary/30 font-black text-sm uppercase tracking-widest active:scale-95 transition-all">
                <Plus size={20} /> New Product
             </button>
          </div>
        </div>

        {/* Inventory Stats Overlay */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
           <InventoryMetric label="Total SKU Count" value={products.length.toString()} icon={Zap} color="primary" />
           <InventoryMetric label="Active Batches" value={batches.length.toString()} icon={ShieldCheck} color="emerald" />
           <InventoryMetric label="Total Stock Units" value={batches.reduce((s, b) => s + b.current_quantity, 0).toString()} icon={Package} color="indigo" />
           <InventoryMetric label="Asset Value" value={`$${batches.reduce((sum, b) => sum + (b.wholesale_cost * b.current_quantity), 0).toLocaleString()}`} icon={TrendingDown} color="rose" />
        </div>

        {/* Global Stock Table Card */}
        <div className="bg-white border rounded-[2.5rem] shadow-sm overflow-hidden flex flex-col">
          <div className="p-8 border-b flex items-center justify-between bg-slate-50/50">
             <div className="flex items-center gap-10">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Master Inventory List</h3>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500 cursor-pointer hover:text-primary transition-colors">
                        Status: <span className="text-slate-900">All Stock</span> <ChevronDown size={14}/>
                    </div>
                </div>
             </div>
             <button className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-primary transition-colors">
                <Filter size={16}/> Advance Filter
             </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] bg-slate-50/10 border-b">
                   <th className="px-10 py-6">Product Information</th>
                   <th className="px-6 py-6 font-bold">Category</th>
                   <th className="px-6 py-6 text-center">Batch Protocol</th>
                   <th className="px-6 py-6 text-center font-bold">FEFO Health</th>
                   <th className="px-6 py-6 text-right">Inventory</th>
                   <th className="px-6 py-6 text-right">Wholesale</th>
                   <th className="px-10 py-6"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((batch) => {
                  const product = products.find(p => p.id === batch.product_id);
                  const isExpiring = new Date(batch.expiry_date).getTime() < new Date().getTime() + (60 * 24 * 60 * 60 * 1000);
                  const isLowStock = batch.current_quantity < (product?.min_inventory_level || 0);

                  return (
                    <tr key={batch.id} className="group hover:bg-slate-50/50 transition-all cursor-default">
                      <td className="px-10 py-6">
                        <div className="flex flex-col">
                            <span className="font-black text-slate-900 text-lg tracking-tight truncate max-w-[200px]">{product?.name || 'Unknown Item'}</span>
                            <span className="text-[10px] font-black text-slate-300 font-mono tracking-tighter mt-1">{product?.barcode || '0000-0000'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                         <span className="px-3 py-1.5 bg-slate-100 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest">{product?.category}</span>
                      </td>
                      <td className="px-6 py-6 text-center font-black font-mono text-slate-400 text-xs">
                         {batch.batch_number}
                      </td>
                      <td className="px-6 py-6 text-center">
                         <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-transparent ${isExpiring ? 'bg-orange-50 text-orange-600 border-orange-200 animate-pulse' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                            {batch.expiry_date}
                            {isExpiring ? <AlertTriangle size={12} className="stroke-[3]"/> : <ShieldCheck size={12} className="stroke-[3]"/>}
                         </div>
                      </td>
                      <td className="px-6 py-6 text-right">
                         <div className="flex flex-col items-end">
                            <span className={`text-xl font-black font-mono tracking-tighter leading-none ${isLowStock ? 'text-rose-500' : 'text-slate-900 group-hover:text-primary transition-colors'}`}>
                                {batch.current_quantity.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-black uppercase text-slate-300 tracking-widest mt-1">Units</span>
                         </div>
                      </td>
                      <td className="px-6 py-6 text-right font-black font-mono text-slate-500 text-sm">
                         ${batch.wholesale_cost.toFixed(2)}
                      </td>
                      <td className="px-10 py-6 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="p-3 hover:bg-white hover:shadow-xl rounded-2xl transition-all border border-transparent hover:border-slate-100">
                             <ExternalLink size={18} className="text-slate-400" />
                         </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

const InventoryMetric = ({ label, value, icon: Icon, color }: any) => {
    const colorMap: any = {
        primary: 'text-primary bg-primary/5 border-primary/10 hover:bg-primary/10',
        emerald: 'text-emerald-500 bg-emerald-50 border-emerald-100 hover:bg-emerald-100',
        rose: 'text-rose-500 bg-rose-50 border-rose-100 hover:bg-rose-100',
        indigo: 'text-indigo-500 bg-indigo-50 border-indigo-100 hover:bg-indigo-100',
    };

    return (
        <div className={`bg-white border p-6 rounded-[2.5rem] shadow-sm transition-all group relative overflow-hidden flex items-center justify-between ${colorMap[color]}`}>
            <div className="relative z-10">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] mb-1 opacity-60">{label}</p>
                <h3 className="text-3xl font-black tracking-tighter text-slate-900">{value}</h3>
            </div>
            <div className="p-4 rounded-ful relative z-10 transition-transform group-hover:scale-125">
                <Icon size={24} className="stroke-[2.5]" />
            </div>
        </div>
    );
};

export default Inventory;
