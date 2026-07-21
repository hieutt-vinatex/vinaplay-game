import React, { useState } from "react";
import { 
  Search, 
  Bell, 
  Coins, 
  Gem, 
  Sparkles,
  Award,
  ChevronDown,
  User,
  LogOut,
  Settings,
  HelpCircle,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  coins: number;
  gems: number;
  trophies: number;
  userNickname: string;
  currentTab: string;
  soundEnabled: boolean;
  onOpenSettings: () => void;
  onNavigateToTab: (tabId: string) => void;
}

export default function Header({
  searchQuery,
  setSearchQuery,
  coins,
  gems,
  trophies,
  userNickname,
  currentTab,
  soundEnabled,
  onOpenSettings,
  onNavigateToTab
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const viewNames: Record<string, { title: string; subtitle: string }> = {
    home: { title: "Tổng quan Sảnh", subtitle: "Chào mừng bạn trở lại, đấu sĩ ngôn từ!" },
    games: { title: "Kho Trò Chơi", subtitle: "Thử thách vốn từ vựng phong phú của bạn hôm nay" },
    rooms: { title: "Phòng Chờ Trận Đấu", subtitle: "Tham gia phòng chơi hoặc tự tạo phòng so tài cùng bạn bè" },
    leaderboard: { title: "Bảng Vàng Vinh Danh", subtitle: "Nơi tôn vinh các bậc thầy ngôn từ Việt Nam" },
    profile: { title: "Hồ Sơ Đấu Sĩ", subtitle: "Xem lại thành tích, lịch sử đấu và bộ sưu tập danh hiệu" },
  };

  const currentMeta = viewNames[currentTab] || { title: "Đang chơi", subtitle: "Hãy tập trung để chiến thắng!" };

  const notifications = [
    { id: 1, title: "🏆 Đạt thành tích mới!", desc: "Bạn đã vượt qua mốc 10 lượt nối từ liên tục trong Nối Từ Ghép Việt.", time: "10 phút trước", read: false },
    { id: 2, title: "🔥 Sự kiện Tuần mới", desc: "X2 Vàng khi chơi game 'Nối Từ Ghép Việt' từ hôm nay đến hết Chủ Nhật.", time: "2 giờ trước", read: false },
    { id: 3, title: "🪙 Đã nhận thưởng ngày", desc: "+100 Vàng & +10 Đá Quý điểm danh hàng ngày thành công.", time: "8 giờ trước", read: true },
  ];

  return (
    <header className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 md:py-6 md:px-8 border-b border-slate-100/60 bg-white/40 backdrop-blur-md sticky top-0 z-20">
      
      {/* Title & Description Section */}
      <div className="flex-1 min-w-0" id="header-branding">
        <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
          {currentMeta.title}
          {currentTab === "home" && <motion.span animate={{ rotate: [0, 15, -15, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="inline-block">👋</motion.span>}
        </h2>
        <p className="text-xs md:text-sm text-slate-500 font-medium mt-0.5 truncate">{currentMeta.subtitle}</p>
      </div>

      {/* Action Tray */}
      <div className="flex items-center flex-wrap gap-3.5 md:gap-5" id="header-action-tray">
        
        {/* Real-time search */}
        {["home", "games", "rooms"].includes(currentTab) && (
          <div className="relative w-full max-w-xs md:w-64" id="header-search-bar">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm trò chơi, phòng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs md:text-sm rounded-2xl border border-slate-200 bg-white/70 backdrop-blur-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
            />
          </div>
        )}

        {/* Currency Widgets with subtle hover highlights */}
        <div className="flex items-center gap-2.5 bg-white/80 border border-slate-100 p-1.5 rounded-2xl shadow-sm" id="header-stats-widget">
          {/* Gold Coins */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl hover:bg-slate-50 transition-colors cursor-default" title="Vàng của bạn">
            <Coins className="w-4 h-4 text-amber-500 fill-amber-400 animate-bounce" style={{ animationDuration: '3s' }} />
            <span className="text-xs md:text-sm font-bold text-slate-700">{coins.toLocaleString()}</span>
          </div>

          {/* Gems */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl hover:bg-slate-50 transition-colors cursor-default" title="Đá quý">
            <Gem className="w-4.5 h-4.5 text-cyan-500 fill-cyan-400" />
            <span className="text-xs md:text-sm font-bold text-slate-700">{gems.toLocaleString()}</span>
          </div>

          {/* Trophy */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl hover:bg-slate-50 transition-colors cursor-default" title="Cúp xếp hạng">
            <Award className="w-4.5 h-4.5 text-purple-500 fill-purple-100" />
            <span className="text-xs md:text-sm font-bold text-slate-700">{trophies.toLocaleString()}</span>
          </div>
        </div>

        {/* Notifications Popover */}
        <div className="relative" id="notifications-dropdown">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2.5 rounded-2xl bg-white border transition-all duration-300 relative ${
              showNotifications 
                ? "border-indigo-500 text-indigo-600 shadow-md" 
                : "border-slate-100 text-slate-500 hover:text-slate-800 hover:shadow-sm"
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
          </button>

          <AnimatePresence>
            {showNotifications && (
              <>
                {/* Click outside backdrop */}
                <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                  className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-xl border border-slate-100 rounded-3xl p-4.5 shadow-2xl z-40"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Thông báo mới</h4>
                    <button className="text-[10px] font-extrabold text-indigo-600 hover:underline">Đọc tất cả</button>
                  </div>
                  
                  <div className="space-y-3.5 mt-3 max-h-72 overflow-y-auto pr-1">
                    {notifications.map((item) => (
                      <div 
                        key={item.id} 
                        className={`p-3 rounded-2xl transition-all cursor-pointer ${
                          item.read ? "bg-slate-50/50 hover:bg-slate-50" : "bg-indigo-50/40 hover:bg-indigo-50/60 border-l-2 border-indigo-500"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <p className="text-xs font-bold text-slate-800">{item.title}</p>
                          <span className="text-[9px] font-medium text-slate-400">{item.time}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Menu Dropdown */}
        <div className="relative" id="profile-avatar-dropdown">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 bg-white border border-slate-100 rounded-2xl hover:shadow-md transition-all duration-300"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-[11px] text-white uppercase shadow-sm">
              {userNickname.substring(0, 2)}
            </div>
            <span className="text-xs font-bold text-slate-700 hidden sm:inline max-w-[80px] truncate">{userNickname}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${showProfileMenu ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowProfileMenu(false)} />
                
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-52 bg-white/95 backdrop-blur-xl border border-slate-100 rounded-2xl p-2.5 shadow-2xl z-40"
                >
                  <button 
                    onClick={() => { setShowProfileMenu(false); onNavigateToTab("profile"); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Hồ sơ của tôi
                  </button>
                  <button 
                    onClick={() => { setShowProfileMenu(false); onOpenSettings(); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Cài đặt hệ thống
                  </button>
                  <div className="h-px bg-slate-100 my-1" />
                  <button 
                    onClick={() => { setShowProfileMenu(false); alert("Chào tạm biệt bạn! Cảm ơn đã đồng hành cùng VinaPlay."); }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-rose-400" />
                    Đăng xuất
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
}
