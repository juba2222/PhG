import React from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import toast from 'react-hot-toast';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // For local testing/demo purposes if Supabase is not configured
    if (email === 'demo@pharmacy.com' && password === 'demo123') {
      toast.success('Demo Login Successful! (Offline Mode)');
      // Simulate session in localStorage or internal state
      localStorage.setItem('pharma_demo_session', 'true');
      window.location.href = '/'; // Full reload to refresh context
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="card w-full max-w-md shadow-2xl p-10 border-0">
        <h1 className="text-3xl font-bold text-pharmacy-500 mb-2">PharmaPOS</h1>
        <p className="text-slate-400 text-sm mb-8">Access your pharmacy management dashboard</p>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
            <input 
              type="email" 
              className="input-field" 
              placeholder="e.g. pharmacist@hope.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Password</label>
            <input 
              type="password" 
              className="input-field" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="w-full btn btn-primary h-12 text-lg">Sign In</button>
        </form>
        
        <div className="mt-8 pt-8 border-t border-slate-100 text-center text-xs text-slate-400">
          <p>Don't have an account? <span className="text-pharmacy-500 font-bold cursor-pointer hover:underline" onClick={() => navigate('/register')}>Start a 7-day trial</span></p>
          <div className="mt-4 p-4 bg-slate-50 rounded-lg text-left">
            <p className="font-bold text-slate-600 mb-1">Local Test Demo:</p>
            <p>Email: demo@pharmacy.com</p>
            <p>Pass: demo123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
