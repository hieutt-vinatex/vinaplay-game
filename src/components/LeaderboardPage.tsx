import React, { useState } from "react";
import { 
  Trophy, 
  Sparkles, 
  Award, 
  Crown, 
  TrendingUp, 
  Search,
  ChevronRight,
  Shield,
  Zap
} from "lucide-react";
import { motion } from "motion/react";
import { LeaderboardEntry } from "../types";
import { playClickSound } from "../utils/audio";

interface LeaderboardPageProps {
  leaderboard: LeaderboardEntry[];
  searchQuery: string;
  soundEnabled: boolean;
}

export default function LeaderboardPage({
  leaderboard,
  searchQuery,
  soundEnabled
}: LeaderboardPageProps) {
  const [activeFilter, setActiveFilter] = useState<"all" | "week" | "month">("all");

  const filteredLeaderboard = leaderboard.filter((p) => {
    if (!searchQuery) return true;
    return p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           p.badge.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const topThree = filteredLeaderboard.slice(0, 3);
  const restOfPlayers = filteredLeaderboard.slice(3);

  const handleFilterChange = (filter: "all" | "week" | "month") => {
    if (soundEnabled) playClickSound();
    setActiveFilter(filter);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-8 bg-gradient-to-tr from-slate-50/50 via-white to-sky-50/35" id="leaderboard-view">
      
      {/* 1. Filter Switch Row */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-4.5 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Trophy className="w-5.5 h-5.5 text-yellow-500 fill-yellow-100" />
            Bảng Vàng Danh Vọng
          </h3>
          <p className="text-xs text-slate-400">Xem bảng xếp hạng các đại đấu sĩ từ ghép vĩ đại nhất cả nước</p>
        </div>

        <div className="flex items-center gap-2" id="leaderboard-filters">
          {(["all", "month", "week"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => handleFilterChange(filter)}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition-all ${
                activeFilter === filter
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-slate-50 text-slate-500 hover:text-slate-800"
              }`}
            >
              {filter === "all" ? "Tất cả" : filter === "month" ? "Tháng này" : "Tuần này"}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Top 3 Podium (High fidelity) */}
      {topThree.length >= 3 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto pt-4 items-end" id="podium-showcase">
          
          {/* Silver - Second Place */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-[2rem] border border-slate-100 p-6 text-center space-y-3 shadow-md relative overflow-hidden order-2 sm:order-1 sm:h-[260px] flex flex-col justify-center"
          >
            <div className="absolute top-0 inset-x-0 h-1.5 bg-slate-300" />
            <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-600 border-4 border-white shadow-md flex items-center justify-center font-black text-xl mx-auto uppercase relative">
              {topThree[1].name.substring(0, 2)}
              <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-slate-400 text-white font-extrabold text-[10px] flex items-center justify-center border-2 border-white">2</span>
            </div>
            <div>
              <h4 className="font-black text-slate-800 text-sm truncate">{topThree[1].name}</h4>
              <span className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-500 block w-max mx-auto mt-1">
                {topThree[1].badge}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-50">
              <p className="text-sm font-black text-slate-800">{topThree[1].xp.toLocaleString()} XP</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Tỷ lệ thắng: {topThree[1].winRate}</p>
            </div>
          </motion.div>

          {/* Gold - First Place */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-tr from-white to-amber-50 rounded-[2.5rem] border-2 border-amber-200 p-8 text-center space-y-4 shadow-xl relative overflow-hidden order-1 sm:order-2 sm:h-[310px] flex flex-col justify-center"
          >
            {/* Crown icon on top */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-yellow-500 animate-bounce">
              <Crown className="w-10 h-10 fill-yellow-400 text-yellow-500" />
            </div>
            
            <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 text-white border-4 border-white shadow-lg flex items-center justify-center font-black text-2xl mx-auto uppercase relative">
              {topThree[0].name.substring(0, 2)}
              <span className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-yellow-500 text-white font-extrabold text-xs flex items-center justify-center border-2 border-white shadow">1</span>
            </div>
            <div>
              <h4 className="font-black text-slate-800 text-base truncate flex items-center gap-1 justify-center">
                {topThree[0].name}
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400 animate-spin" />
              </h4>
              <span className="text-[9px] font-extrabold px-3 py-0.8 rounded-full bg-amber-100 text-amber-800 block w-max mx-auto mt-1.5">
                👑 {topThree[0].badge}
              </span>
            </div>
            <div className="pt-3 border-t border-amber-200/40">
              <p className="text-base font-black text-amber-600">{topThree[0].xp.toLocaleString()} XP</p>
              <p className="text-xs text-slate-400 mt-0.5">Tỷ lệ thắng: {topThree[0].winRate}</p>
            </div>
          </motion.div>

          {/* Bronze - Third Place */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-[2rem] border border-slate-100 p-6 text-center space-y-3 shadow-md relative overflow-hidden order-3 sm:h-[240px] flex flex-col justify-center"
          >
            <div className="absolute top-0 inset-x-0 h-1.5 bg-orange-300" />
            <div className="w-14 h-14 rounded-full bg-orange-50 text-orange-700 border-4 border-white shadow-md flex items-center justify-center font-black text-xl mx-auto uppercase relative">
              {topThree[2].name.substring(0, 2)}
              <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-orange-500 text-white font-extrabold text-[10px] flex items-center justify-center border-2 border-white">3</span>
            </div>
            <div>
              <h4 className="font-black text-slate-800 text-sm truncate">{topThree[2].name}</h4>
              <span className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-orange-50 text-orange-700 block w-max mx-auto mt-1">
                {topThree[2].badge}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-50">
              <p className="text-sm font-black text-slate-800">{topThree[2].xp.toLocaleString()} XP</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Tỷ lệ thắng: {topThree[2].winRate}</p>
            </div>
          </motion.div>

        </div>
      )}

      {/* 3. Detailed Ranking Table (Rest of Players) */}
      <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm max-w-4xl mx-auto" id="rankings-table">
        <div className="p-5.5 border-b border-slate-50 flex items-center justify-between flex-wrap gap-3 bg-slate-50/50">
          <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Xếp hạng Đấu Sĩ Từ Vựng</h4>
          <span className="text-[10px] font-bold text-slate-400">Cập nhật lúc {new Date().toLocaleDateString("vi-VN")}</span>
        </div>

        <div className="divide-y divide-slate-50">
          {restOfPlayers.map((player) => (
            <div 
              key={player.rank}
              className="p-4.5 flex items-center justify-between hover:bg-slate-50/30 transition-colors"
            >
              <div className="flex items-center gap-4.5">
                {/* Rank Number */}
                <span className="w-6 text-center text-xs font-black text-slate-400">
                  #{player.rank}
                </span>

                {/* Avatar */}
                <div className="w-8.5 h-8.5 rounded-xl bg-indigo-50 text-indigo-700 font-extrabold flex items-center justify-center text-xs uppercase shadow-sm">
                  {player.name.substring(0, 2)}
                </div>

                <div>
                  <h5 className="text-xs font-black text-slate-800">{player.name}</h5>
                  <span className={`text-[9px] font-extrabold px-2 py-0.2 rounded-full mt-0.5 inline-block ${player.badgeColor}`}>
                    {player.badge}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-8 text-right">
                <div className="hidden sm:block">
                  <p className="text-[10px] text-slate-400">Tỉ lệ thắng PvP</p>
                  <p className="text-xs font-bold text-slate-700">{player.winRate}</p>
                </div>
                
                <div>
                  <p className="text-[10px] text-slate-400">Kinh nghiệm</p>
                  <p className="text-xs font-black text-indigo-600">{player.xp.toLocaleString()} XP</p>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-300" />
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
