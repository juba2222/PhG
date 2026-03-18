import React, { useRef, useState, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useCart } from '../hooks/useCart';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useAuth } from '../context/AuthContext';
import { syncService } from '../services/syncService';
import { db } from '../services/db';
import { Invoice } from '../components/Invoice';
import { BarcodeScanner } from '../components/BarcodeScanner';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';
import {
  ShoppingCart,
  Trash2,
  Printer,
  CheckCircle2,
  Wifi,
  WifiOff,
  Package,
  ScanLine,
  Minus,
  Plus,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  Activity,
  Camera
} from 'lucide-react';

const POS: React.FC = () => {
  const isOnline = useOnlineStatus();
  const auth = useAuth();
  const pharmacyId = auth?.pharmacyId || 'trial-1';
  
  const { 
    cartItems = [], 
    addToCart, 
    removeFromCart, 
    updateItemPrice, 
    updateItemQuantity, 
    clearCart,
    totalAmount = 0 
  } = useCart(pharmacyId);

  const [isProcessing, setIsProcessing] = useState(false);
  const [lastSaleId, setLastSaleId] = useState<string | null>(null);
  const [supabaseSaleId, setSupabaseSaleId] = useState<string | null>(null);
  const saleDate = new Date().toISOString();
  const [searchQuery, setSearchQuery] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  
  const componentRef = useRef<HTMLDivElement>(null);

  // Print Logic
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
  });

  // Sync Logic: Auto-sync when online
  useEffect(() => {
    if (isOnline) {
      syncService.syncPendingSales();
    }
  }, [isOnline]);

  const handleConfirmSale = async () => {
    if (cartItems.length === 0) return;
    setIsProcessing(true);

    const saleDateNow = new Date().toISOString();

    try {
      // 1. Create Sale entry locally
      const saleId = await db.sales.add({
        pharmacy_id: pharmacyId,
        total_amount: totalAmount,
        payment_method: 'cash',
        sale_date: saleDateNow,
        is_returned: false,
        sync_status: isOnline ? 'synced' : 'pending'
      });
      setLastSaleId(saleId as string);

      // 2. Create SaleItems locally + Update Batch quantities
      for (const item of cartItems) {
        await db.saleItems.add({
          pharmacy_id: pharmacyId,
          sale_id: saleId as string,
          batch_id: item.batch.id!,
          quantity: item.quantity,
          sale_price: item.editedPrice
        });

        if (item.batch.id) {
          await db.batches.update(item.batch.id, {
            current_quantity: item.batch.current_quantity - item.quantity
          });
        }
      }

      // 3. Sync if online
      if (isOnline) {
        const sale = await db.sales.get(saleId);
        if (sale) {
          const supId = await syncService.postSaleToSupabase(sale);
          setSupabaseSaleId(supId);
          toast.success('Sale Processed Successfully', { icon: '✅' });
        }
      } else {
        toast('Sale Stored Locally (Offline Queue)', { icon: '📶' });
      }

      clearCart();
    } catch (error) {
      console.error('Sale Confirmation Failed:', error);
      toast.error('Transaction Failed. Please check logs.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col xl:flex-row gap-8 h-[calc(100vh-140px)]">
        {/* Left Side: Product Selection */}
        <div className="flex-1 flex flex-col space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">POS Terminal</h1>
              <p className="text-slate-400 text-sm mt-1">Gaza Hope Pharmacy · <span className="text-primary font-bold">Standard UI v2.4</span></p>
            </div>
            
            <div className={`flex items-center gap-3 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${isOnline ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-orange-50 text-orange-600 border border-orange-200 animate-pulse'}`}>
              {isOnline ? <><Wifi size={14} className="stroke-[3]" /> Cloud Sync Active</> : <><WifiOff size={14} className="stroke-[3]" /> Offline Storage Mode</>}
            </div>
          </div>

          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
              <ScanLine size={24} className="text-slate-300 group-focus-within:text-primary transition-colors" />
            </div>
            <input 
              type="text" 
              placeholder="Scan Barcode or Search Generic Name..."
              className="w-full h-16 bg-white border-2 border-slate-100 rounded-2xl pl-16 pr-6 text-xl font-medium focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all shadow-sm group-hover:shadow-md"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if(e.key === 'Enter') {
                  addToCart(searchQuery);
                  setSearchQuery('');
                }
              }}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-3 items-center">
              <button 
                onClick={() => setShowScanner(true)}
                className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                title="Open Camera Scanner"
              >
                <Camera size={20} />
              </button>
              <kbd className="hidden md:flex px-2 py-1 bg-slate-100 text-slate-400 rounded text-[10px] uppercase font-bold border border-slate-200 shadow-sm">Enter</kbd>
            </div>
          </div>

          {showScanner && (
            <BarcodeScanner 
              onScan={(code) => {
                addToCart(code);
                setShowScanner(false);
              }}
              onClose={() => setShowScanner(false)}
            />
          )}

          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Selected Items</h3>
              {cartItems.length > 0 && <button onClick={clearCart} className="text-xs font-bold text-destructive hover:underline">Clear Basket</button>}
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {cartItems.length === 0 ? (
                <div className="h-full border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-300 space-y-6 animate-pulse">
                  <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center">
                    <ShoppingCart size={40} className="stroke-[1.5]" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-slate-400">Scanner Ready</p>
                    <p className="text-xs text-slate-300 mt-1 uppercase tracking-widest">Waiting for first scan...</p>
                  </div>
                </div>
              ) : (
                cartItems.map((item) => {
                  const margin = item.batch.wholesale_cost ? ((item.editedPrice - item.batch.wholesale_cost) / item.batch.wholesale_cost) * 100 : 0;
                  const isLowMargin = margin < 10;

                  return (
                    <div key={item.batch.id} className="bg-white border p-5 rounded-2xl shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                      {isLowMargin && <div className="absolute top-0 left-0 w-1 h-full bg-destructive" />}
                      
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-slate-50 rounded-xl flex items-center justify-center text-primary border border-slate-100 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                          <Package size={28} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h4 className="font-bold text-slate-800 text-lg truncate">{item.product.name}</h4>
                              <div className="flex items-center gap-3 mt-1.5">
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Batch: {item.batch.batch_number}</span>
                                <span className="text-[10px] font-black uppercase text-primary tracking-tighter">Exp: {item.batch.expiry_date}</span>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="flex items-center border rounded-xl overflow-hidden shadow-sm h-10 w-fit ml-auto">
                                <button onClick={() => updateItemQuantity(item.batch.id!, item.quantity - 1)} className="p-2 hover:bg-slate-50 text-slate-400"><Minus size={14}/></button>
                                <input 
                                  type="number" 
                                  value={item.quantity}
                                  onChange={(e) => updateItemQuantity(item.batch.id!, parseInt(e.target.value))}
                                  className="w-12 text-center text-sm font-bold border-x h-full focus:bg-primary/5 focus:text-primary outline-none" 
                                />
                                <button onClick={() => updateItemQuantity(item.batch.id!, item.quantity + 1)} className="p-2 hover:bg-slate-50 text-slate-400"><Plus size={14}/></button>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-50">
                            <div className="flex items-center gap-6">
                              <div className="space-y-1">
                                <span className="text-[10px] font-black text-slate-300 uppercase block tracking-widest">Unit Price ($)</span>
                                <input 
                                  type="number" 
                                  value={item.editedPrice}
                                  onChange={(e) => updateItemPrice(item.batch.id!, parseFloat(e.target.value))}
                                  className={`w-28 text-lg font-black font-mono focus:text-primary outline-none transition-colors border-b-2 border-transparent focus:border-primary ${isLowMargin ? 'text-destructive' : 'text-slate-800'}`}
                                />
                              </div>
                              <div className="space-y-1">
                                <span className="text-[10px] font-black text-slate-300 uppercase block tracking-widest">Net Margin</span>
                                <div className={`flex items-center gap-1 font-black font-mono text-sm ${isLowMargin ? 'text-destructive animate-pulse' : 'text-emerald-500'}`}>
                                  {isLowMargin ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                                  {margin.toFixed(1)}%
                                </div>
                              </div>
                            </div>

                            <button onClick={() => removeFromCart(item.batch.id!)} className="p-2 bg-slate-50 text-slate-300 hover:bg-destructive/10 hover:text-destructive rounded-lg transition-all">
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Checkout Summary */}
        <div className="w-full xl:w-[450px] flex flex-col space-y-6">
          <div className="bg-slate-900 text-white rounded-[2.5rem] p-10 flex flex-col shadow-2xl relative overflow-hidden group">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] pointer-events-none rounded-full transform translate-x-1/2 -translate-y-1/2" />
            
            <div className="mb-10 flex items-center justify-between relative z-10">
              <span className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Checkout Terminal</span>
              <div className="h-2 w-2 bg-primary rounded-full animate-ping" />
            </div>

            <div className="space-y-8 relative z-10 flex-1">
              <div className="space-y-2">
                <span className="text-xs font-black text-slate-500 uppercase tracking-widest block">Total Payable</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-black font-mono tracking-tighter text-white animate-in zoom-in-50 duration-500">${totalAmount.toFixed(2)}</span>
                  <span className="text-primary font-bold text-sm tracking-wider">USD</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-1 backdrop-blur-md">
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Items</span>
                   <span className="text-2xl font-black font-mono">{cartItems.length} SKU</span>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-1 backdrop-blur-md">
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Units</span>
                   <span className="text-2xl font-black font-mono">{cartItems.reduce((s, i) => s + i.quantity, 0)} PCS</span>
                </div>
              </div>

              <div className="bg-primary/10 border border-primary/20 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <span>Current Date</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
                {lastSaleId && (
                   <div className="flex items-center justify-between text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/20 p-2 rounded-lg border border-primary/30">
                    <span className="flex items-center gap-2"><CheckCircle2 size={12}/> Ref ID</span>
                    <span className="font-mono">{supabaseSaleId || 'LOCAL-' + lastSaleId.slice(0, 8)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-12 space-y-4 relative z-10">
              <button 
                onClick={handleConfirmSale}
                disabled={cartItems.length === 0 || isProcessing}
                className="w-full h-20 bg-primary hover:bg-primary/90 text-white rounded-3xl text-xl font-black flex items-center justify-center gap-4 shadow-xl shadow-primary/30 active:scale-[0.98] transition-all disabled:opacity-20 disabled:scale-100"
              >
                {isProcessing ? (
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>SECURE CONFIRM...</span>
                  </div>
                ) : (
                  <>CONFIRM SALE <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" /></>
                )}
              </button>
              
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => handlePrint()}
                  disabled={!lastSaleId || !isOnline}
                  className="h-14 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all border border-white/10 disabled:opacity-10"
                >
                  <Printer size={18} /> PRINT PDF
                </button>
                <button 
                  onClick={clearCart}
                  className="h-14 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold flex items-center justify-center gap-3 transition-all border border-white/10"
                >
                  <ShoppingCart size={18} /> NEW SALE
                </button>
              </div>

              {!isOnline && lastSaleId && (
                <div className="bg-orange-500/10 border border-orange-500/20 p-3 rounded-xl flex items-center gap-3 text-[10px] text-orange-400 uppercase font-black tracking-widest">
                  <AlertCircle size={14}/> Printing locked in offline mode
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border rounded-[2rem] p-8 flex flex-col flex-1 shadow-sm overflow-hidden">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Activity size={16}/> Live Activity Feed
             </h3>
             <div className="space-y-6 overflow-y-auto no-scrollbar">
                {lastSaleId ? (
                  <div className="flex gap-4 group cursor-default">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                      <CheckCircle2 size={18}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <p className="text-[13px] font-bold text-slate-800">Sale {lastSaleId.slice(0, 8)}</p>
                        <span className="text-[10px] font-bold text-slate-300">Just now</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">Sale of ${totalAmount.toFixed(2)} completed successfully.</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 opacity-30 gap-4 grayscale">
                    <Package size={32}/>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Stream inactive</p>
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>

      {/* Printer Utility Container */}
      <div style={{ display: 'none' }}>
        <Invoice 
          ref={componentRef}
          pharmacyName="Gaza Hope Pharmacy"
          transactionId={supabaseSaleId || (lastSaleId ? `OFFLINE-${lastSaleId}` : null)}
          saleDate={saleDate}
          items={cartItems}
          totalAmount={totalAmount}
          paymentMethod="Cash"
        />
      </div>
    </Layout>
  );
};

// Simple History UI Helpers

export default POS;
