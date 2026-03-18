import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Settings, 
  LogOut, 
  ChevronRight,
  Menu,
  Bell,
  Search,
  Zap
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = React.useState(true);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/pos', icon: ShoppingCart, label: 'POS Terminal' },
    { to: '/inventory', icon: Package, label: 'Inventory' },
    { to: '/settings', icon: Settings, label: 'Configuration' },
  ];

  const currentPage = navItems.find(item => item.to === location.pathname)?.label || 'Overview';

  return (
    <div className="flex h-screen bg-slate-50/50 backdrop-blur-3xl overflow-hidden">
      {/* Unified Sidebar */}
      <aside className={`bg-white border-r h-full transition-all duration-500 ease-in-out flex flex-col z-50 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="h-20 flex items-center px-6 border-b border-muted group cursor-pointer" onClick={() => setSidebarOpen(!isSidebarOpen)}>
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300">
            <Zap size={22} fill="currentColor" />
          </div>
          {isSidebarOpen && (
            <div className="ml-3 overflow-hidden whitespace-nowrap">
              <span className="text-xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500">
                PharmaFlow
              </span>
            </div>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => 
                `flex items-center gap-4 px-4 py-3 rounded-lg group relative transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary text-primary-foreground shadow-sm' 
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                }`
              }
            >
              <item.icon size={20} className={`min-w-5 shrink-0 transition-transform duration-300 group-hover:scale-110`} />
              {isSidebarOpen && (
                <>
                  <span className="font-semibold text-sm flex-1 truncate">{item.label}</span>
                  {location.pathname === item.to && (
                    <div className="absolute right-2 w-1.5 h-1.5 bg-primary-foreground rounded-full animate-pulse" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t bg-slate-50/50">
          <button 
            onClick={handleSignOut}
            className="flex items-center gap-4 w-full px-4 py-3 text-destructive hover:bg-destructive/10 rounded-lg group transition-all"
          >
            <LogOut size={20} className="shrink-0 group-hover:translate-x-1 transition-transform" />
            {isSidebarOpen && <span className="font-bold text-sm">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full bg-slate-50/50 overflow-hidden">
        {/* Dynamic Header */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="text-xs font-bold text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
              Management <ChevronRight size={10} /> {currentPage}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex relative group">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Global Search..." 
                className="bg-accent/50 border-0 rounded-full pl-10 pr-4 py-2 text-xs w-64 focus:ring-2 ring-primary transition-all bg-transparent border-slate-200 border"
              />
            </div>
            
            <button className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition-all">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-white" />
            </button>
            
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-indigo-600 border-2 border-white shadow-md flex items-center justify-center text-white font-bold text-sm">
              PH
            </div>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
