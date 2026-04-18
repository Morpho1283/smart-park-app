/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  MapPin, 
  Navigation, 
  Clock, 
  CreditCard, 
  BarChart3, 
  Settings, 
  Search, 
  ChevronRight, 
  CircleDot, 
  Car, 
  LayoutDashboard, 
  User, 
  Bell,
  CheckCircle2,
  AlertCircle,
  Map as MapIcon,
  Timer,
  Wallet,
  Building2,
  TrendingUp,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';

// --- Types ---

type AppMode = 'welcome' | 'driver' | 'municipality';

interface ParkingSlot {
  id: string;
  name: string;
  type: 'regulated' | 'private' | 'mall';
  price: number;
  distance: string;
  availability: number; // 0 to 100
  zone: 'green' | 'blue' | 'red';
  coords: { x: number; y: number };
}

// --- Mock Data ---

const MOCK_SLOTS: ParkingSlot[] = [
  { id: '1', name: 'Boulevard El Massira', type: 'regulated', price: 5, distance: '200m', availability: 85, zone: 'green', coords: { x: 30, y: 40 } },
  { id: '2', name: 'Mâarif Shopping Center', type: 'mall', price: 15, distance: '450m', availability: 40, zone: 'blue', coords: { x: 60, y: 70 } },
  { id: '3', name: 'Gauthier Underground', type: 'private', price: 20, distance: '800m', availability: 15, zone: 'red', coords: { x: 10, y: 20 } },
  { id: '4', name: 'Rabat Ville Station', type: 'regulated', price: 5, distance: '1.2km', availability: 65, zone: 'green', coords: { x: 80, y: 30 } },
  { id: '5', name: 'Marina Private', type: 'private', price: 10, distance: '300m', availability: 95, zone: 'blue', coords: { x: 45, y: 15 } },
];

const OCCUPANCY_DATA = [
  { hour: '08:00', rate: 45 },
  { hour: '10:00', rate: 92 },
  { hour: '12:00', rate: 85 },
  { hour: '14:00', rate: 70 },
  { hour: '17:00', rate: 95 },
  { hour: '19:00', rate: 60 },
  { hour: '21:00', rate: 30 },
];

const REVENUE_DATA = [
  { day: 'Mon', revenue: 12400 },
  { day: 'Tue', revenue: 14200 },
  { day: 'Wed', revenue: 13800 },
  { day: 'Thu', revenue: 15600 },
  { day: 'Fri', revenue: 18900 },
  { day: 'Sat', revenue: 21000 },
  { day: 'Sun', revenue: 11000 },
];

// --- Components ---

const StatCard = ({ title, value, icon: Icon, trend }: { title: string, value: string, icon: any, trend?: string }) => (
  <div className="bg-bento-card p-6 rounded-bento border border-bento-border shadow-sm transition-all hover:bg-white/5 group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-bento-accent/10 rounded-lg text-bento-accent">
        <Icon size={20} />
      </div>
      {trend && (
        <span className={cn(
          "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
          trend.startsWith('+') ? "bg-bento-accent/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
        )}>
          {trend}
        </span>
      )}
    </div>
    <h3 className="text-bento-dim text-[10px] font-bold uppercase tracking-widest mb-2">{title}</h3>
    <p className="text-3xl font-bold text-bento-text">{value}</p>
  </div>
);

// --- Sub-Views ---

const DriverMobileApp = () => {
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [step, setStep] = useState<'map' | 'reservation' | 'payment' | 'active'>('map');
  const [activeSessionTime, setActiveSessionTime] = useState(3600); // 1 hour in seconds
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let timer: any;
    if (step === 'active') {
      timer = setInterval(() => {
        setActiveSessionTime(prev => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredSlots = useMemo(() => {
    return MOCK_SLOTS.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery]);

  return (
    <div className="relative w-full h-[800px] max-w-[400px] mx-auto bg-bento-bg border-[8px] border-bento-border rounded-[3rem] overflow-hidden shadow-2xl flex flex-col">
      {/* Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-bento-card border-b border-x border-bento-border rounded-b-2xl z-50 flex items-center justify-center">
        <div className="w-12 h-1 bg-white/10 rounded-full" />
      </div>

      <AnimatePresence mode="wait">
        {step === 'map' && (
          <motion.div 
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col"
          >
            {/* Header / Search */}
            <div className="p-6 pt-12 bg-bento-card border-b border-bento-border z-10">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-bento-accent rounded-lg flex items-center justify-center text-white font-bold">P</div>
                  <h1 className="font-bold text-bento-text">SmartPark</h1>
                </div>
                <div className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center border border-bento-border">
                  <User size={16} className="text-bento-dim" />
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-bento-dim" size={18} />
                <input 
                  type="text" 
                  placeholder="Find parking..."
                  className="w-full bg-bento-bg border border-bento-border rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-1 focus:ring-bento-accent outline-none text-bento-text transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Map Area */}
            <div className="flex-1 bg-[#0D1117] relative overflow-hidden">
              {/* Simulated Map Background */}
              <div className="absolute inset-0 grid grid-cols-6 grid-rows-8 gap-0 opacity-10 pointer-events-none">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div key={i} className="border border-bento-border" />
                ))}
              </div>
              
              {/* Glow effects on "roads" */}
              <div className="absolute left-1/2 top-0 w-[1px] h-full bg-bento-accent/20 -translate-x-1/2" />
              <div className="absolute left-0 top-1/2 h-[1px] w-full bg-bento-accent/20 -translate-y-1/2" />

              {/* Pins */}
              {filteredSlots.map(slot => (
                <motion.button
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group"
                  style={{ left: `${slot.coords.x}%`, top: `${slot.coords.y}%` }}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <div className={cn(
                    "p-2 rounded-full shadow-[0_0_15px_rgba(35,134,54,0.3)] border border-white/20 transition-colors",
                    slot.zone === 'green' ? "bg-bento-accent" : slot.zone === 'blue' ? "bg-blue-600" : "bg-rose-600"
                  )}>
                    <Car className="text-white" size={16} />
                  </div>
                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-bento-card border border-bento-border px-2 py-1 rounded shadow text-[10px] font-bold whitespace-nowrap hidden group-hover:block z-20 text-bento-text">
                    {slot.price} MAD
                  </div>
                </motion.button>
              ))}

              {/* Current Location Pin */}
              <div className="absolute left-[20%] top-[60%] w-6 h-6 bg-bento-accent/20 rounded-full animate-pulse flex items-center justify-center">
                <div className="w-2 h-2 bg-bento-accent rounded-full border border-white" />
              </div>
            </div>

            {/* Bottom Sheet Overlay */}
            <AnimatePresence>
              {selectedSlot && (
                <motion.div 
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  className="absolute bottom-0 left-0 w-full bg-bento-card border-t border-bento-border rounded-t-[2.5rem] shadow-2xl p-6 pb-12 z-40"
                >
                  <div className="w-12 h-1 bg-white/10 rounded-full mx-auto mb-6" />
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-lg font-bold text-bento-text">{selectedSlot.name}</h2>
                      <div className="flex items-center gap-2 text-bento-dim text-xs mt-1 font-bold">
                        <MapPin size={12} />
                        <span className="uppercase tracking-wider">0.2 MI • Zone B</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-bento-accent">{selectedSlot.price}</span>
                      <span className="text-[10px] text-bento-dim font-black ml-1 uppercase">MAD/HR</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-8">
                    <div className="bg-bento-bg border border-bento-border p-3 rounded-2xl">
                      <p className="text-[10px] text-bento-dim font-black uppercase tracking-widest mb-2">Availability</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-bento-border rounded-full overflow-hidden">
                          <div className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            selectedSlot.availability > 50 ? "bg-bento-accent" : selectedSlot.availability > 20 ? "bg-amber-500" : "bg-rose-500"
                          )} style={{ width: `${selectedSlot.availability}%` }} />
                        </div>
                        <span className="text-xs font-black text-bento-text">{selectedSlot.availability}%</span>
                      </div>
                    </div>
                    <div className="bg-bento-bg border border-bento-border p-4 rounded-2xl flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-bento-dim font-black uppercase tracking-widest mb-1">Type</p>
                        <p className="text-xs font-black capitalize text-bento-text">{selectedSlot.type}</p>
                      </div>
                      <CircleDot className="text-bento-accent" size={16} />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={() => setStep('reservation')}
                      className="flex-1 bg-bento-accent hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-xs py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(35,134,54,0.3)]"
                    >
                      Reserve Spot
                    </button>
                    <button 
                      onClick={() => setSelectedSlot(null)}
                      className="w-14 h-14 bg-bento-bg border border-bento-border flex items-center justify-center rounded-xl text-bento-dim hover:text-bento-text transition-colors"
                    >
                      <Bell size={20} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {step === 'reservation' && selectedSlot && (
          <motion.div 
            key="reservation"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="flex-1 p-6 pt-12 bg-bento-bg flex flex-col"
          >
            <button onClick={() => setStep('map')} className="w-10 h-10 bg-bento-card border border-bento-border rounded-xl flex items-center justify-center mb-8 text-bento-dim">
              <ChevronRight className="rotate-180" size={20} />
            </button>
            <h1 className="text-2xl font-bold text-bento-text mb-2">Checkout</h1>
            <p className="text-bento-dim text-sm font-medium mb-8">Confirm your secure node reservation.</p>

            <div className="space-y-3 mb-auto">
              <div className="p-4 bg-bento-card border border-bento-border rounded-2xl flex items-center gap-4">
                <div className="w-10 h-10 bg-bento-accent/10 text-bento-accent rounded-xl flex items-center justify-center">
                  <Timer size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-bento-dim font-black uppercase tracking-widest">Duration</p>
                  <p className="text-bento-text font-bold">1 Hour Cycle</p>
                </div>
                <div className="ml-auto flex items-center gap-3">
                  <button className="w-8 h-8 rounded-lg bg-bento-bg border border-bento-border flex items-center justify-center text-bento-dim hover:text-bento-text">-</button>
                  <span className="font-bold text-bento-text">1</span>
                  <button className="w-8 h-8 rounded-lg bg-bento-accent border border-bento-accent/50 flex items-center justify-center text-white">+</button>
                </div>
              </div>

              <div className="p-4 bg-bento-card border border-bento-border rounded-2xl flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-500/10 text-blue-400 rounded-xl flex items-center justify-center">
                  <Building2 size={20} />
                </div>
                <div>
                  <p className="text-[10px] text-bento-dim font-black uppercase tracking-widest">Asset</p>
                  <p className="text-bento-text font-bold truncate max-w-[150px]">{selectedSlot.name}</p>
                </div>
              </div>

              <div className="border-t border-bento-border my-6 pt-6 font-bold uppercase tracking-widest text-[10px]">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-bento-dim">Base Rate</span>
                  <span className="text-bento-text">{selectedSlot.price} MAD</span>
                </div>
                <div className="flex justify-between items-center mb-6">
                  <span className="text-bento-dim">Service Fee</span>
                  <span className="text-bento-text">2 MAD</span>
                </div>
                <div className="flex justify-between items-center text-lg font-black border-t border-bento-border pt-6">
                  <span className="text-bento-text">Total</span>
                  <span className="text-bento-accent">{selectedSlot.price + 2} MAD</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setStep('payment')}
              className="mt-8 w-full bg-bento-text text-bento-bg font-black uppercase tracking-widest py-4 rounded-xl transition-transform active:scale-95"
            >
              Initialize Payment
            </button>
          </motion.div>
        )}

        {step === 'payment' && (
          <motion.div 
            key="payment"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="flex-1 p-6 pt-12 bg-bento-bg flex flex-col"
          >
            <h1 className="text-2xl font-bold text-bento-text mb-8 text-center">Identity Verification</h1>

            <div className="bg-[#1D1D1F] border border-[#303030] p-6 rounded-3xl text-white shadow-2xl mb-8 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
              <div className="flex justify-between items-start mb-12">
                <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                  <Zap size={16} className="text-bento-accent" />
                </div>
                <p className="font-bold text-[10px] text-white/40 uppercase tracking-[0.3em]">PRO Terminal</p>
              </div>
              <div className="text-xl font-medium tracking-[0.3em] mb-4 text-white/90">•••• •••• •••• 4821</div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">Holder</p>
                  <p className="text-xs font-bold uppercase">A. Benslimane</p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">Limit</p>
                  <p className="text-xs font-bold">$10K</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-auto text-[10px] font-black uppercase tracking-widest">
              <p className="text-bento-dim mb-4">Network Protocols</p>
              <button className="w-full flex items-center justify-between p-4 bg-bento-card border border-bento-border rounded-2xl group transition-all hover:border-white/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-bento-bg rounded-lg flex items-center justify-center text-bento-dim border border-bento-border group-hover:text-bento-accent transition-colors">
                    <Wallet size={16} />
                  </div>
                  <span className="text-bento-text">Digital M-Wallet</span>
                </div>
                <div className="w-4 h-4 rounded-full border border-bento-border" />
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-white/5 border border-bento-accent/50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-bento-accent text-white rounded-lg flex items-center justify-center">
                    <CreditCard size={16} />
                  </div>
                  <span className="text-bento-accent">Primary Credit Line</span>
                </div>
                <div className="w-4 h-4 rounded-full border-[5px] border-bento-accent bg-white" />
              </button>
            </div>

            <button 
              onClick={() => setStep('active')}
              className="mt-8 mb-4 w-full bg-bento-accent text-white font-black uppercase tracking-widest py-4 rounded-xl shadow-lg shadow-bento-accent/10 flex items-center justify-center gap-2"
            >
              Sign & Reserve
            </button>
            <p className="text-[9px] text-center text-bento-dim font-bold uppercase tracking-widest">Encrypted via RSA-4096 Protocol</p>
          </motion.div>
        )}

        {step === 'active' && (
          <motion.div 
            key="active"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 p-6 pt-12 bg-bento-bg flex flex-col"
          >
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="relative mb-12">
                {/* Circular Loader */}
                <svg className="w-56 h-56 -rotate-90">
                  <circle cx="112" cy="112" r="105" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-white/5" />
                  <motion.circle 
                    cx="112" 
                    cy="112" 
                    r="105" 
                    stroke="currentColor" 
                    strokeWidth="4" 
                    fill="transparent" 
                    strokeDasharray="660"
                    initial={{ strokeDashoffset: 660 }}
                    animate={{ strokeDashoffset: 660 * (1 - activeSessionTime / 3600) }}
                    className="text-bento-accent stroke-round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-[10px] font-black text-bento-accent uppercase tracking-widest mb-1">Time Sync</p>
                  <p className="text-5xl font-black text-bento-text tabular-nums">
                    {formatTime(activeSessionTime)}
                  </p>
                </div>
              </div>

              <div className="bg-bento-card border border-bento-border p-6 rounded-3xl w-full mb-8">
                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-bento-border">
                  <div className="w-10 h-10 bg-bento-accent/10 text-bento-accent rounded-full flex items-center justify-center">
                    <Zap size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-black text-bento-dim uppercase tracking-widest">Active Node</p>
                    <p className="text-sm font-bold text-bento-text">{selectedSlot?.name}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-left">
                  <div>
                    <p className="text-[10px] font-black text-bento-dim uppercase tracking-widest mb-1">Status</p>
                    <span className="text-xs font-black text-bento-accent uppercase tracking-widest flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-bento-accent rounded-full animate-pulse" />
                      Encrypted-Link
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-bento-dim uppercase tracking-widest mb-1">Spot ID</p>
                    <p className="text-xs font-bold text-bento-text">#{selectedSlot?.id}042-DT</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="bg-bento-card border border-bento-border text-bento-text font-black uppercase tracking-widest text-xs py-4 rounded-xl transition-all">
                End Sync
              </button>
              <button className="bg-bento-accent text-white font-black uppercase tracking-widest text-xs py-4 rounded-xl transition-all">
                Add Cycle
              </button>
            </div>
            
            <button
              onClick={() => {
                setStep('map');
                setSelectedSlot(null);
              }}
              className="mt-6 text-bento-dim text-[10px] font-black uppercase tracking-[0.2em] hover:text-bento-text transition-colors"
            >
              Exit Terminal
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav Bridge */}
      <div className="h-1 w-24 bg-bento-border rounded-full mx-auto mb-2 mt-auto" />
    </div>
  );
};

const MunicipalityDashboard = () => {
  return (
    <div className="p-8 space-y-6 bg-bento-bg min-h-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold text-bento-text">City Insights Dashboard</h1>
          <p className="text-bento-dim text-sm">Real-time mobility & revenue analytics for Casablanca.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-bento-card rounded-xl border border-bento-border p-1">
            <button className="px-4 py-2 text-xs font-bold rounded-lg bg-bento-accent text-white">Today</button>
            <button className="px-4 py-2 text-xs font-bold text-bento-dim hover:text-bento-text">Week</button>
            <button className="px-4 py-2 text-xs font-bold text-bento-dim hover:text-bento-text">Month</button>
          </div>
          <button className="p-2.5 bg-bento-card border border-bento-border text-bento-dim rounded-xl hover:text-bento-text">
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Stats Overview - Grid Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Users" value="24,582" icon={User} trend="+12.5%" />
        <StatCard title="Occupancy Rate" value="78.2%" icon={CircleDot} trend="-2.4%" />
        <StatCard title="Total Revenue" value="342.1K MAD" icon={TrendingUp} trend="+8.1%" />
        <StatCard title="CO2 Saved" value="1.2 Tons" icon={Zap} trend="+15.0%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Occupancy Chart - Spans 2 columns */}
        <div className="lg:col-span-2 bg-bento-card p-6 rounded-bento border border-bento-border">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-bento-text">Occupancy Patterns</h3>
              <p className="text-xs text-bento-dim uppercase tracking-wider font-bold">Daily peak hours analysis</p>
            </div>
            <BarChart3 className="text-bento-dim" size={20} />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={OCCUPANCY_DATA}>
                <defs>
                  <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#238636" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#238636" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#30363D" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill: '#8B949E', fontSize: 10}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#8B949E', fontSize: 10}} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#161B22', borderRadius: '12px', border: '1px solid #30363D', color: '#E6EDF3' }}
                />
                <Area type="monotone" dataKey="rate" stroke="#238636" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Distribution */}
        <div className="bg-bento-card p-6 rounded-bento border border-bento-border flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-bento-text">Revenue Stream</h3>
            <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-bento-accent" size={16} />
            </div>
          </div>
          <div className="flex-1 h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#30363D" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#8B949E', fontSize: 10}} />
                <YAxis hide />
                <RechartsTooltip 
                   cursor={{fill: 'rgba(255,255,255,0.05)'}}
                   contentStyle={{ backgroundColor: '#161B22', borderRadius: '12px', border: '1px solid #30363D', color: '#E6EDF3' }}
                />
                <Bar dataKey="revenue" fill="#238636" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 flex items-center justify-between p-4 bg-white/5 rounded-xl border border-bento-border">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-bento-accent/20 text-bento-accent rounded-lg">
                <LayoutDashboard size={14} />
              </div>
              <span className="text-xs font-bold text-bento-dim uppercase tracking-wider">Daily Avg</span>
            </div>
            <span className="text-lg font-black text-bento-text">15.2K</span>
          </div>
        </div>
      </div>

      <div className="bg-bento-accent/10 border border-bento-border/50 rounded-bento p-8 text-bento-text relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-bento-accent/5 skew-x-[-20deg] translate-x-12" />
        <div className="relative z-10 max-w-2xl">
          <div className="bg-bento-accent w-12 h-12 rounded-xl flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(35,134,54,0.4)]">
            <Zap className="text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-4">Impact Report: Informal Sector</h2>
          <p className="text-bento-dim text-lg leading-relaxed">
            By digitizing payments, SmartPark has recaptured <span className="text-bento-text font-bold">8.4M MAD</span> since launch 
            from informal systems, directly funding new city infrastructure and social programs.
          </p>
        </div>
      </div>
    </div>
  );
};

const WelcomeView = ({ onStart }: { onStart: (mode: AppMode) => void, key?: string }) => {
  return (
    <div className="relative min-h-screen bg-bento-bg flex flex-col items-center justify-center overflow-hidden p-6 text-center">
      {/* Animated Atmosphere Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-bento-accent rounded-full blur-[160px] opacity-10 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600 rounded-full blur-[160px] opacity-10 animate-pulse transition-all delay-1000" />
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 max-w-4xl"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-bento-card border border-bento-border rounded-full text-bento-accent text-[10px] font-black uppercase tracking-[0.2em] mb-8">
          <Zap size={14} />
          Smart Mobility Platform
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black text-bento-text mb-6 tracking-tight leading-[0.9]">
          SMART<span className="text-bento-accent">PARK</span>
          <br />
          PRO
        </h1>
        
        <p className="text-bento-dim text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
          Transforming Moroccan urban mobility with predictive intelligence, 
          real-time availability, and secure digital payments.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <button 
            onClick={() => onStart('driver')}
            className="group relative p-8 bg-bento-card border border-bento-border rounded-bento text-left overflow-hidden transition-all hover:bg-white/5"
          >
            <div className="absolute -right-4 -bottom-4 text-white/5 group-hover:text-white/[0.08] transition-colors">
              <Car size={160} strokeWidth={1} />
            </div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-bento-accent text-white rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-bento-accent/20">
                <MapIcon />
              </div>
              <h3 className="text-xl font-bold text-bento-text mb-2">Driver Preview</h3>
              <p className="text-sm text-bento-dim">Real-time search, navigation & mobile payment simulation.</p>
            </div>
          </button>

          <button 
            onClick={() => onStart('municipality')}
            className="group relative p-8 bg-bento-card border border-bento-border rounded-bento text-left overflow-hidden transition-all hover:bg-white/5"
          >
            <div className="absolute -right-4 -bottom-4 text-white/5 group-hover:text-white/[0.08] transition-colors">
              <LayoutDashboard size={160} strokeWidth={1} />
            </div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-slate-700 text-white rounded-xl flex items-center justify-center mb-6 border border-slate-600">
                <BarChart3 />
              </div>
              <h3 className="text-xl font-bold text-bento-text mb-2">City Admin</h3>
              <p className="text-sm text-bento-dim">Governance dashboard, mobility data & revenue tracking.</p>
            </div>
          </button>
        </div>
      </motion.div>

      <div className="absolute bottom-10 left-0 w-full flex justify-center z-10">
        <div className="flex items-center gap-8 text-bento-dim text-[10px] font-black uppercase tracking-[0.2em] bg-bento-card/50 px-8 py-4 rounded-full border border-bento-border backdrop-blur-sm">
          <span>Casablanca</span>
          <div className="w-1 h-1 bg-bento-border rounded-full" />
          <span>Tangier</span>
          <div className="w-1 h-1 bg-bento-border rounded-full" />
          <span>Marrakech</span>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [mode, setMode] = useState<AppMode>('welcome');

  return (
    <div className="min-h-screen font-sans bg-bento-bg text-bento-text overflow-x-hidden selection:bg-bento-accent/30">
      <AnimatePresence mode="wait">
        {mode === 'welcome' && <WelcomeView key="welcome" onStart={setMode} />}
        
        {mode !== 'welcome' && (
          <motion.div 
            key="interface"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col pt-16 md:pt-0"
          >
            {/* Global Context Bar */}
            <div className="fixed top-0 left-0 w-full z-50 bg-bento-bg/80 backdrop-blur-md border-b border-bento-border px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setMode('welcome')}
                  className="flex items-center gap-2 hover:bg-white/5 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <div className="w-6 h-6 bg-bento-accent rounded flex items-center justify-center text-white text-xs font-bold">P</div>
                  <span className="font-bold text-sm">SmartPark Pro</span>
                </button>
                <div className="h-4 w-[1px] bg-bento-border" />
                <span className="text-[10px] font-black text-bento-dim uppercase tracking-widest hidden sm:inline">
                  {mode === 'driver' ? 'NYC: DOWNTOWN' : 'Insight Terminal'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex bg-bento-card border border-bento-border rounded-lg p-1 text-[10px] font-bold">
                  <button 
                    onClick={() => setMode('driver')}
                    className={cn("px-3 py-1.5 rounded-md transition-all", mode === 'driver' ? "bg-bento-accent text-white shadow-sm" : "text-bento-dim opacity-60")}
                  >
                    Driver
                  </button>
                  <button 
                    onClick={() => setMode('municipality')}
                    className={cn("px-3 py-1.5 rounded-md transition-all", mode === 'municipality' ? "bg-bento-accent text-white shadow-sm" : "text-bento-dim opacity-60")}
                  >
                    Admin
                  </button>
                </div>
              </div>
            </div>

            <main className="flex-1">
              {mode === 'driver' ? (
                <div className="py-20 flex flex-col items-center justify-center bg-bento-bg">
                   <div className="mb-12 text-center max-w-xl px-6">
                      <h2 className="text-4xl font-black text-bento-text mb-4 tracking-tight">System Preview</h2>
                      <p className="text-bento-dim leading-relaxed">
                        Interface layer for real-time mobile interaction. 
                        Testing NYC: Downtown cluster nodes.
                      </p>
                   </div>
                   <DriverMobileApp />
                </div>
              ) : (
                <div className="pt-16 pb-12">
                   <MunicipalityDashboard />
                </div>
              )}
            </main>

            <footer className="bg-bento-card border-t border-bento-border py-12 px-6">
              <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-bento-accent rounded-xl flex items-center justify-center text-white font-black text-xl">P</div>
                  <div>
                    <p className="font-bold text-bento-text">SmartPark Pro</p>
                    <p className="text-[10px] font-bold text-bento-dim uppercase tracking-widest">Global Mobility Infrastructure</p>
                  </div>
                </div>
                <div className="flex gap-12 text-center md:text-left">
                  <div>
                    <p className="text-[10px] font-bold text-bento-dim uppercase tracking-widest mb-4">Network Status</p>
                    <ul className="text-xs font-bold text-bento-text space-y-2">
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-bento-accent rounded-full" /> AI Prediction</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-bento-accent rounded-full" /> Beacon Mesh</li>
                      <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-bento-accent rounded-full" /> Secure Pay</li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-bento-dim uppercase tracking-widest mb-4">Operations</p>
                    <ul className="text-xs font-bold text-bento-dim space-y-2">
                      <li>Log: NYC-DT</li>
                      <li>Node: CAS-MA</li>
                      <li>Ver: 2.0.4-PRO</li>
                    </ul>
                  </div>
                </div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
