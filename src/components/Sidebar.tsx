import React, { useState } from "react";
import { 
  Gamepad2, 
  Home, 
  Trophy, 
  Users, 
  User, 
  Settings, 
  Volume2, 
  VolumeX,
  Sparkles,
  HelpCircle,
  Menu,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { playClickSound } from "../utils/audio";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userNickname: string;
  userLevel: number;
  userXp: number;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  onOpenSettings: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  userNickname,
  userLevel,
  userXp,
  soundEnabled,
  setSoundEnabled,
  onOpenSettings
}: SidebarProps) {
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const menuItems = [
    { id: "home", label: "Trang chủ", icon: Home, color: "from-blue-500 to-cyan-400" },
    { id: "games", label: "Kho trò chơi", icon: Gamepad2, color: "from-purple-500 to-indigo-400" },
    { id: "rooms", label: "Phòng chơi", icon: Users, color: "from-pink-500 to-rose-400" },
    { id: "leaderboard", label: "Bảng xếp hạng", icon: Trophy, color: "from-amber-500 to-yellow-400" },
    { id: "profile", label: "Cá nhân", icon: User, color: "from-emerald-500 to-teal-400" },
  ];

  const handleTabChange = (tabId: string) => {
    if (soundEnabled) playClickSound();
    setCurrentTab(tabId);
    setIsOpenMobile(false);
  };

  const toggleSound = () => {
    if (!soundEnabled) playClickSound();
    setSoundEnabled(!soundEnabled);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white/70 backdrop-blur-xl border-r border-white/40 p-5 shadow-[4px_0_30px_-5px_rgba(0,0,0,0.05)]">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-2 py-4 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(79,70,229,0.4)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Gamepad2 className="w-5.5 h-5.5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl font-black bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent tracking-tight flex items-center gap-1.5 font-sans">
            VinaPlay
            <Sparkles className="w-4.5 h-4.5 text-amber-500 fill-amber-500 animate-spin" style={{ animationDuration: '8s' }} />
          </h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Viet Game Hub 2026</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 space-y-1.5" id="nav-menu">
        <p className="text-[10px] font-extrabold text-slate-400/80 px-3 py-2 uppercase tracking-wider">Khám phá</p>
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => handleTabChange(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 relative group overflow-hidden ${
                isActive 
                  ? "text-white shadow-[0_10px_20px_-4px_rgba(79,70,229,0.25)]" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {/* Active Background Pill */}
              {isActive && (
                <motion.div 
                  layoutId="activeTabBg"
                  className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 -z-10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              
              {/* Left Color Indicator (Inactive hover) */}
              <div className={`w-1.5 h-5 rounded-full bg-gradient-to-b ${item.color} absolute left-0 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-1 duration-300 ${isActive ? 'hidden' : ''}`} />

              <IconComponent className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
              <span className="relative z-10">{item.label}</span>
              
              {item.id === "rooms" && (
                <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">
                  LIVE
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Control Utility Row */}
      <div className="py-4 border-t border-slate-100 flex items-center justify-around text-slate-400 bg-slate-50/50 rounded-2xl px-2 my-4">
        <button 
          onClick={toggleSound}
          id="toggle-sound-btn"
          className="p-2 hover:text-slate-700 hover:bg-white rounded-xl transition-all shadow-sm shadow-transparent hover:shadow-slate-100/80" 
          title={soundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
        >
          {soundEnabled ? <Volume2 className="w-5 h-5 text-indigo-500" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
        </button>
        <button 
          onClick={() => { if (soundEnabled) playClickSound(); onOpenSettings(); }}
          id="open-settings-btn"
          className="p-2 hover:text-slate-700 hover:bg-white rounded-xl transition-all shadow-sm shadow-transparent hover:shadow-slate-100/80"
          title="Cài đặt"
        >
          <Settings className="w-5 h-5" />
        </button>
        <a 
          href="https://vietword.hub/docs"
          target="_blank"
          rel="noreferrer"
          className="p-2 hover:text-slate-700 hover:bg-white rounded-xl transition-all shadow-sm shadow-transparent hover:shadow-slate-100/80"
          title="Hướng dẫn"
        >
          <HelpCircle className="w-5 h-5" />
        </a>
      </div>

      {/* Bottom Profile Badge */}
      <div 
        id="sidebar-profile-card"
        onClick={() => handleTabChange("profile")}
        className="flex items-center gap-3.5 p-3 rounded-2xl bg-gradient-to-r from-slate-50 to-white border border-slate-100 hover:border-indigo-100 hover:shadow-md cursor-pointer transition-all duration-300 group"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 via-orange-500 to-rose-500 flex items-center justify-center font-bold text-white shadow-sm shadow-orange-200 uppercase group-hover:scale-105 transition-transform">
          {userNickname.substring(0, 2)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">{userNickname}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] font-extrabold bg-indigo-50 text-indigo-600 px-1.5 py-0.2 rounded">LV {userLevel}</span>
            <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${userXp}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpenMobile(!isOpenMobile)}
          id="mobile-menu-toggle"
          className="p-3 bg-white/90 backdrop-blur-md rounded-2xl shadow-lg text-slate-700 border border-slate-100"
        >
          {isOpenMobile ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Desktop Sidebar (Persistent) */}
      <div className="hidden md:block w-72 h-screen shrink-0 sticky top-0 z-30">
        {sidebarContent}
      </div>

      {/* Mobile Drawer (Responsive Overlay) */}
      <AnimatePresence>
        {isOpenMobile && (
          <div className="md:hidden fixed inset-0 z-40 flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpenMobile(false)}
              className="fixed inset-0 bg-black/30 backdrop-blur-sm"
            />
            
            {/* Drawer container */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-80 h-full max-w-[85vw]"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
