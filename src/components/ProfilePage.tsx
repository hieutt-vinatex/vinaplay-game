import React, { useState } from "react";
import { 
  User, 
  Award, 
  Shield, 
  Settings, 
  Calendar, 
  Coins, 
  Gem, 
  Check, 
  Bookmark, 
  Flame, 
  Trophy, 
  Edit3,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { motion } from "motion/react";
import { playClickSound, playSuccessSound } from "../utils/audio";

interface ProfilePageProps {
  userNickname: string;
  setUserNickname: (name: string) => void;
  userLevel: number;
  userXp: number;
  coins: number;
  gems: number;
  soundEnabled: boolean;
}

export default function ProfilePage({
  userNickname,
  setUserNickname,
  userLevel,
  userXp,
  coins,
  gems,
  soundEnabled
}: ProfilePageProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userNickname);
  const [unlockedTitle, setUnlockedTitle] = useState("Đại Đấu Sĩ");

  const achievements = [
    { id: 1, title: "Tiên Phong Ngôn Từ", desc: "Đã chơi ván game đầu tiên tại VinaPlay.", reward: "100 Vàng", target: 1, progress: 1, claimed: true },
    { id: 2, title: "Bậc Thầy Chuỗi Từ", desc: "Nối thành công liên tiếp 10 từ ghép tiếng Việt.", reward: "250 Vàng", target: 10, progress: 12, claimed: false },
    { id: 3, title: "Đấu Sĩ Kỷ Lục", desc: "Đạt mốc 1,000 điểm tích lũy trong một trận.", reward: "50 Đá Quý", target: 1000, progress: 840, claimed: false },
    { id: 4, title: "Học Giả Chăm Chỉ", desc: "Đăng nhập và điểm danh liên tục 3 ngày.", reward: "300 Vàng", target: 3, progress: 2, claimed: false },
  ];

  const matchHistory = [
    { id: "match-1", game: "Nối Từ Ghép Việt", opponent: "Minh Quân", result: "Thắng (Chung cuộc)", pts: "+150 XP", coins: "+80 Vàng", date: "Hôm nay, 18:24" },
    { id: "match-2", game: "Nối Từ Ghép Việt", opponent: "Trợ Lý AI Gemini", result: "Thắng (AI bại trận)", pts: "+120 XP", coins: "+60 Vàng", date: "Hôm qua, 15:10" },
    { id: "match-3", game: "Nối Từ Ghép Việt", opponent: "Thảo Vy", result: "Thua (Hạng 2)", pts: "+40 XP", coins: "+15 Vàng", date: "04 Tháng 7, 21:05" },
  ];

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempName.trim()) return;

    if (soundEnabled) playSuccessSound();
    setUserNickname(tempName.trim());
    setIsEditingName(false);
  };

  const handleClaimAchievement = (achId: number) => {
    if (soundEnabled) playSuccessSound();
    alert("Nhận phần thưởng thành tựu thành công! +150 Vàng!");
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-8 bg-gradient-to-tr from-slate-50/50 via-white to-sky-50/35" id="profile-container">
      
      {/* 1. Upper Showcase Profile Card */}
      <div className="w-full bg-white rounded-[2.5rem] border border-slate-100 p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        {/* Abstract background gradient highlight */}
        <div className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-indigo-100/40 blur-2xl" />

        <div className="flex flex-col md:flex-row items-center gap-5 md:gap-6 text-center md:text-left z-10">
          {/* Custom Avatar */}
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center font-black text-white text-3xl shadow-lg uppercase relative">
            {userNickname.substring(0, 2)}
            <span className="absolute -bottom-1 -right-1 w-6.5 h-6.5 rounded-xl bg-amber-400 border-2 border-white text-slate-800 font-extrabold text-xs flex items-center justify-center shadow">
              🌟
            </span>
          </div>

          <div className="space-y-2">
            {/* Nickname Form / Editor */}
            {isEditingName ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm font-black text-slate-700 max-w-[150px] uppercase"
                  required
                  maxLength={12}
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow transition-all"
                >
                  Lưu
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">{userNickname}</h3>
                <button 
                  onClick={() => { if (soundEnabled) playClickSound(); setIsEditingName(true); }}
                  className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Custom Title and badges */}
            <div className="flex items-center gap-2 flex-wrap justify-center md:justify-start text-xs">
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100">
                ⭐ {unlockedTitle}
              </span>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100">
                🏆 Top 3.5%
              </span>
            </div>

            <p className="text-xs text-slate-400 flex items-center gap-1.5 justify-center md:justify-start">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Đăng ký từ tháng 07/2026
            </p>
          </div>
        </div>

        {/* Level Circle Progress widget */}
        <div className="w-full max-w-[200px] md:w-44 text-center space-y-2 bg-slate-50 p-4 rounded-3xl border border-slate-100/50 z-10" id="profile-level-card">
          <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Cấp Độ Hiện Tại</p>
          <p className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Cấp {userLevel}</p>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full" style={{ width: `${userXp}%` }} />
          </div>
          <p className="text-[10px] text-slate-400 font-bold">{userXp}% để lên Cấp {userLevel + 1}</p>
        </div>

      </div>

      {/* 2. Grid split for achievements and match history */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Achievements list - Spans 7 columns */}
        <div className="lg:col-span-7 space-y-4">
          <h4 className="text-sm font-black text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
            <Award className="w-4.5 h-4.5 text-amber-500" />
            Thành Tích Cá Nhân ({achievements.filter(a => a.claimed).length} / {achievements.length})
          </h4>

          <div className="space-y-4" id="achievements-list">
            {achievements.map((ach) => (
              <div 
                key={ach.id} 
                className="bg-white rounded-3xl border border-slate-100/80 p-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    {ach.title}
                    {ach.claimed && <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50" />}
                  </h5>
                  <p className="text-xs text-slate-400 leading-relaxed">{ach.desc}</p>
                  
                  {/* Progress Indicator */}
                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${ach.claimed ? "bg-emerald-500" : "bg-indigo-500"}`}
                        style={{ width: `${Math.min(100, (ach.progress / ach.target) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">{ach.progress} / {ach.target}</span>
                  </div>
                </div>

                <div className="text-right flex flex-col justify-between h-full space-y-3 shrink-0">
                  <span className="text-[10px] font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full block text-center w-max ml-auto">
                    💎 {ach.reward}
                  </span>
                  
                  {ach.progress >= ach.target && !ach.claimed ? (
                    <button
                      onClick={() => handleClaimAchievement(ach.id)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] rounded-xl transition-all shadow-sm"
                    >
                      Nhận thưởng
                    </button>
                  ) : ach.claimed ? (
                    <span className="text-[10px] font-bold text-slate-400 block pr-2">Đã nhận</span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-400 block pr-2">Chưa đạt</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Match history list - Spans 5 columns */}
        <div className="lg:col-span-5 space-y-4">
          <h4 className="text-sm font-black text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
            <Bookmark className="w-4.5 h-4.5 text-blue-500" />
            Lịch Sử Thi Đấu Gần Đây
          </h4>

          <div className="space-y-3.5" id="match-history-list">
            {matchHistory.map((match) => (
              <div 
                key={match.id}
                className="bg-white rounded-2xl border border-slate-100 p-4 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="text-xs font-black text-slate-800">{match.game}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Đối thủ: <strong className="text-indigo-500">{match.opponent}</strong></p>
                  </div>
                  <span className="text-[10px] text-slate-400">{match.date}</span>
                </div>

                <div className="flex justify-between items-center border-t border-slate-50 pt-2 text-xs font-bold">
                  <span className={match.result.includes("Thắng") ? "text-emerald-600" : "text-rose-500"}>
                    {match.result}
                  </span>

                  <div className="flex gap-2">
                    <span className="text-[10px] font-extrabold bg-indigo-50 text-indigo-600 px-2 py-0.2 rounded">
                      {match.pts}
                    </span>
                    <span className="text-[10px] font-extrabold bg-amber-50 text-amber-600 px-2 py-0.2 rounded">
                      {match.coins}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
