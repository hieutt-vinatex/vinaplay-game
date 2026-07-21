import React, { useState } from "react";
import { 
  Sparkles, 
  Gamepad2, 
  Play, 
  Users, 
  Trophy, 
  TrendingUp, 
  Clock, 
  Award, 
  Zap, 
  Plus, 
  CheckCircle,
  Search,
  ArrowRight,
  Bookmark,
  Shuffle
} from "lucide-react";
import { motion } from "motion/react";
import { Game, Room, LeaderboardEntry, DailyQuest, CategoryType } from "../types";
import { playClickSound } from "../utils/audio";

interface DashboardProps {
  searchQuery: string;
  games: Game[];
  rooms: Room[];
  leaderboard: LeaderboardEntry[];
  quests: DailyQuest[];
  onPlayGame: (gameId: string) => void;
  onCreateRoom: (gameId: string) => void;
  onJoinRoom: (roomId: string) => void;
  soundEnabled: boolean;
  onClaimQuestReward: (questId: string) => void;
  onNavigateToTab: (tabId: string) => void;
}

export default function Dashboard({
  searchQuery,
  games,
  rooms,
  leaderboard,
  quests,
  onPlayGame,
  onCreateRoom,
  onJoinRoom,
  soundEnabled,
  onClaimQuestReward,
  onNavigateToTab
}: DashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>("all");

  const categories: { id: CategoryType; label: string; count: number }[] = [
    { id: "all", label: "Tất cả trò chơi", count: games.length },
    { id: "word", label: "Nối & Đố Từ", count: games.filter(g => g.category === "word").length },
    { id: "puzzle", label: "Giải đố trí tuệ", count: games.filter(g => g.category === "puzzle").length },
    { id: "multiplayer", label: "Đấu mạng PvP", count: games.filter(g => g.category === "multiplayer").length },
  ];

  // Filter games based on search and category
  const filteredGames = games.filter(game => {
    const matchesSearch = searchQuery 
      ? game.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        game.vietnameseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.description.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    
    const matchesCategory = selectedCategory === "all" ? true : game.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Filter rooms based on search
  const filteredRooms = rooms.filter(room => {
    if (!searchQuery) return true;
    return room.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           room.gameTitle.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleCategorySelect = (catId: CategoryType) => {
    if (soundEnabled) playClickSound();
    setSelectedCategory(catId);
  };

  const handlePlayNow = (gameId: string) => {
    if (soundEnabled) playClickSound();
    onPlayGame(gameId);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-8 bg-gradient-to-tr from-slate-50/50 via-white to-sky-50/35" id="dashboard-container">
      
      {/* 1. Featured Event & Daily Challenge Banner (High visual fidelity) */}
      <div 
        id="dashboard-hero-banner"
        className="w-full rounded-[2.5rem] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 md:p-10 text-white relative overflow-hidden shadow-[0_20px_50px_rgba(79,70,229,0.25)] flex flex-col md:flex-row items-center justify-between gap-6"
      >
        {/* Animated background highlights */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-cyan-400/20 blur-3xl animate-pulse" />
        <div className="absolute left-1/3 -bottom-16 w-80 h-80 rounded-full bg-purple-400/25 blur-3xl" />

        <div className="flex-1 z-10 space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-black text-amber-300 uppercase tracking-wider shadow-sm border border-white/5 animate-bounce">
            <Sparkles className="w-4 h-4 fill-amber-300" />
            Sự kiện tuần lễ từ vựng 2026
          </div>
          
          <h1 className="text-3xl md:text-4.5xl font-black leading-tight tracking-tight font-sans">
            Thách Thức <span className="text-amber-300 bg-gradient-to-r from-yellow-300 to-amber-200 bg-clip-text text-transparent">Nối Từ</span> đỉnh cao cùng AI!
          </h1>
          
          <p className="text-sm md:text-base text-blue-100 font-medium max-w-xl leading-relaxed">
            Chơi game <strong className="text-white font-bold">"Nối Từ Ghép Việt"</strong> ngay hôm nay để nhận thêm <strong className="text-amber-300">+200% Vàng</strong>, thăng cấp đấu sĩ và đứng đầu bảng xếp hạng quốc gia!
          </p>

          <div className="flex items-center flex-wrap justify-center md:justify-start gap-3.5 pt-2">
            <button
              onClick={() => handlePlayNow("word-chain")}
              id="hero-play-btn"
              className="px-7 py-3.5 bg-white text-indigo-700 font-black text-sm rounded-2xl shadow-lg shadow-black/10 hover:shadow-xl hover:scale-103 hover:bg-slate-50 transition-all flex items-center gap-2 group"
            >
              <Play className="w-4.5 h-4.5 text-indigo-600 fill-indigo-600 group-hover:scale-110 transition-transform" />
              Chơi ván mới
            </button>
            <button
              onClick={() => { if (soundEnabled) playClickSound(); onNavigateToTab("rooms"); }}
              id="hero-lobby-btn"
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-2xl transition-all border border-white/15 backdrop-blur-md flex items-center gap-2"
            >
              <Users className="w-4.5 h-4.5" />
              Xem sảnh đấu PvPs
            </button>
          </div>
        </div>

        {/* Visual Showcase (3D letter puzzle look using HTML elements) */}
        <div className="w-full max-w-[280px] md:max-w-xs aspect-square relative z-10 flex items-center justify-center" id="banner-art">
          <div className="w-56 h-56 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md rotate-6 relative flex items-center justify-center shadow-2xl">
            {/* Layered floating tiles */}
            <div className="absolute -top-4 -left-4 w-20 h-20 rounded-2xl bg-amber-400 text-white flex flex-col items-center justify-center font-black text-3xl shadow-xl -rotate-12 animate-pulse">
              <span>N</span>
              <span className="text-[10px] font-bold mt-[-4px] text-amber-900/40">Nối từ</span>
            </div>
            
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-3xl bg-indigo-500 border border-white/30 text-white flex flex-col items-center justify-center font-black text-4xl shadow-2xl rotate-12">
              <span>T</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">Tiếng Việt</span>
            </div>

            <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-2xl bg-cyan-400 text-slate-800 flex flex-col items-center justify-center font-black text-3xl shadow-xl -rotate-6">
              <span>V</span>
              <span className="text-[10px] font-bold mt-[-4px] text-cyan-900/40">Vui vẻ</span>
            </div>
            
            <div className="absolute top-4 right-2 w-10 h-10 rounded-lg bg-emerald-400 text-white flex items-center justify-center font-black text-lg shadow-lg rotate-45">
              <span>G</span>
            </div>
          </div>
        </div>

      </div>

      {/* 2. Main Platform Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column (Games & Rooms) - spans 8 columns */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Game Selection Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div id="games-section-title">
                <h3 className="text-lg md:text-xl font-black text-slate-800 flex items-center gap-2">
                  <Gamepad2 className="w-5.5 h-5.5 text-indigo-500" />
                  Sân Chơi Trò Chơi
                </h3>
                <p className="text-xs text-slate-400">Chọn game để khởi đấu so tài cùng AI hoặc bạn bè</p>
              </div>

              {/* Shuffling random game button */}
              <button 
                onClick={() => {
                  if (soundEnabled) playClickSound();
                  const randGame = games[Math.floor(Math.random() * games.length)];
                  onPlayGame(randGame.id);
                }}
                id="random-game-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-600 text-xs font-bold transition-all shadow-sm"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Chọn ngẫu nhiên
              </button>
            </div>

            {/* Categories pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full" id="categories-filter">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  id={`cat-btn-${cat.id}`}
                  className={`px-4.5 py-2 rounded-2xl text-xs font-bold shrink-0 transition-all duration-300 ${
                    selectedCategory === cat.id
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : "bg-white text-slate-500 border border-slate-100 hover:border-slate-200 hover:text-slate-800"
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              ))}
            </div>

            {/* Games Grid (With Nối Từ as premium and others as placeholder preview) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5" id="games-grid">
              {filteredGames.length === 0 ? (
                <div className="col-span-2 py-12 text-center bg-white rounded-3xl border border-slate-100 p-6">
                  <p className="text-slate-400 font-bold text-sm">Không tìm thấy trò chơi nào phù hợp.</p>
                </div>
              ) : (
                filteredGames.map((game) => (
                  <div
                    key={game.id}
                    id={`game-card-${game.id}`}
                    className="group bg-white rounded-3xl border border-slate-100/80 hover:border-indigo-200 hover:shadow-[0_15px_30px_-5px_rgba(79,70,229,0.06)] p-5.5 transition-all duration-300 relative flex flex-col justify-between min-h-[190px] overflow-hidden"
                  >
                    {/* Background gradient blur on hover */}
                    <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-50 group-hover:bg-indigo-100/50 rounded-bl-full transition-colors -z-10" />

                    <div>
                      <div className="flex items-start justify-between">
                        {/* Icon */}
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${game.gradient} flex items-center justify-center text-white shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform`}>
                          <span className="text-xl font-black">{game.title.substring(0, 1)}</span>
                        </div>

                        {/* Badges */}
                        <div className="flex flex-col items-end gap-1">
                          {game.badge && (
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white shadow-sm uppercase tracking-wider scale-95">
                              {game.badge}
                            </span>
                          )}
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                            Độ khó: {game.difficulty}
                          </span>
                        </div>
                      </div>

                      {/* Info text */}
                      <div className="mt-3.5 space-y-1">
                        <h4 className="text-sm font-black text-slate-800 group-hover:text-indigo-600 transition-colors">
                          {game.vietnameseTitle}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {game.description}
                        </p>
                      </div>
                    </div>

                    {/* Bottom stats & CTA */}
                    <div className="flex items-center justify-between border-t border-slate-50 pt-3 mt-4">
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {game.activePlayers.toLocaleString()} người đang chơi
                      </span>
                      
                      <button
                        onClick={() => handlePlayNow(game.id)}
                        className={`px-4.5 py-1.5 text-xs font-extrabold rounded-xl transition-all duration-300 ${
                          game.id === "word-chain"
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-100 hover:shadow-lg hover:shadow-indigo-200 hover:translate-y-[-1px]"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        }`}
                      >
                        {game.id === "word-chain" ? "Chơi ngay" : "Sắp ra mắt"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Multiplayer Lobby Rooms section */}
          <div className="space-y-4" id="lobby-rooms-section">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                  <Users className="w-5.5 h-5.5 text-pink-500" />
                  Phòng Chơi Đang Chờ
                </h3>
                <p className="text-xs text-slate-400">Tham gia phòng chơi ngay lập tức hoặc so tài cùng đồng đội</p>
              </div>
              <button
                onClick={() => { if (soundEnabled) playClickSound(); onNavigateToTab("rooms"); }}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 hover:underline"
              >
                Tất cả phòng
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Room List row */}
            <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden divide-y divide-slate-50" id="rooms-list-widget">
              {filteredRooms.slice(0, 3).map((room) => (
                <div 
                  key={room.id}
                  className="p-4 flex items-center justify-between flex-wrap gap-3 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center text-xs">
                      {room.host.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        {room.name}
                        {room.status === "playing" ? (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-amber-50 text-amber-600 border border-amber-100">Đang đấu</span>
                        ) : (
                          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-600 border border-emerald-100">Đang chờ</span>
                        )}
                      </h5>
                      <p className="text-[10px] text-slate-400 mt-0.5">Trò chơi: <span className="font-bold text-slate-500">{room.gameTitle}</span> • Chủ phòng: <span className="text-indigo-500 font-medium">{room.host}</span></p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <span className="text-xs font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg">
                      👥 {room.playersCount} / {room.maxPlayers}
                    </span>
                    <button
                      onClick={() => { if (soundEnabled) playClickSound(); onJoinRoom(room.id); }}
                      className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all ${
                        room.status === "playing"
                          ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow"
                      }`}
                      disabled={room.status === "playing"}
                    >
                      {room.status === "playing" ? "Đã đầy" : "Vào phòng"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right column (User Stats, Leaderboard, Daily Tasks) - spans 4 columns */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Quick Stats Widget */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5.5 space-y-4" id="stats-widget">
            <h4 className="text-sm font-black text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-50">
              <TrendingUp className="w-4.5 h-4.5 text-blue-500" />
              Thống Kê Cá Nhân
            </h4>
            
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-slate-50/75 rounded-2xl p-3 text-center space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Số trận đã đấu</p>
                <p className="text-xl font-black text-slate-800">42 ván</p>
                <p className="text-[9px] text-indigo-500 font-semibold">+3 ván hôm nay</p>
              </div>
              
              <div className="bg-slate-50/75 rounded-2xl p-3 text-center space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Tỉ lệ thắng PvP</p>
                <p className="text-xl font-black text-emerald-600">68.4%</p>
                <p className="text-[9px] text-slate-400 font-semibold">Tăng trưởng ổn định</p>
              </div>

              <div className="bg-slate-50/75 rounded-2xl p-3 text-center space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Chuỗi thắng lớn</p>
                <p className="text-xl font-black text-amber-500">5 ván</p>
                <p className="text-[9px] text-amber-600 font-bold flex items-center justify-center gap-0.5">
                  <Zap className="w-3 h-3 fill-amber-500 text-amber-500" /> Đang giữ
                </p>
              </div>

              <div className="bg-slate-50/75 rounded-2xl p-3 text-center space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Xếp hạng sảnh</p>
                <p className="text-xl font-black text-purple-600">Kim Cương V</p>
                <p className="text-[9px] text-slate-400 font-semibold">Top 3.5% toàn quốc</p>
              </div>
            </div>
          </div>

          {/* Daily Quests Widget */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5.5 space-y-4" id="quests-widget">
            <div className="flex items-center justify-between pb-3 border-b border-slate-50">
              <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Award className="w-4.5 h-4.5 text-amber-500" />
                Nhiệm Vụ Hàng Ngày
              </h4>
              <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                Reset sau 4h
              </span>
            </div>

            <div className="space-y-3.5">
              {quests.map((quest) => (
                <div key={quest.id} className="space-y-1.5" id={`quest-item-${quest.id}`}>
                  <div className="flex justify-between items-start text-xs">
                    <div>
                      <p className={`font-bold ${quest.completed ? "text-slate-400 line-through" : "text-slate-700"}`}>
                        {quest.title}
                      </p>
                      <p className="text-[10px] text-amber-600 font-extrabold mt-0.5">Phần thưởng: {quest.reward}</p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">
                      {quest.progress} / {quest.target}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          quest.completed ? "bg-emerald-500" : "bg-indigo-500"
                        }`}
                        style={{ width: `${(quest.progress / quest.target) * 100}%` }}
                      />
                    </div>

                    {quest.progress >= quest.target && !quest.completed ? (
                      <button
                        onClick={() => onClaimQuestReward(quest.id)}
                        className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-extrabold rounded-lg transition-all shadow-sm"
                      >
                        Nhận
                      </button>
                    ) : quest.completed ? (
                      <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Miniature Leaderboard Widget */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5.5 space-y-4" id="leaderboard-widget">
            <div className="flex items-center justify-between pb-3 border-b border-slate-50">
              <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Trophy className="w-4.5 h-4.5 text-yellow-500 fill-yellow-100" />
                Đại Cao Thủ Sảnh
              </h4>
              <button
                onClick={() => { if (soundEnabled) playClickSound(); onNavigateToTab("leaderboard"); }}
                className="text-[11px] font-bold text-indigo-600 hover:underline"
              >
                Xem tất cả
              </button>
            </div>

            <div className="space-y-3">
              {leaderboard.slice(0, 4).map((player, index) => (
                <div 
                  key={player.rank}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    {/* Rank Badge */}
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[10px] ${
                      index === 0 ? "bg-yellow-100 text-yellow-700" :
                      index === 1 ? "bg-slate-100 text-slate-600" :
                      index === 2 ? "bg-orange-100 text-orange-700" : "text-slate-400"
                    }`}>
                      {player.rank}
                    </span>
                    
                    {/* Avatar */}
                    <div className="w-7.5 h-7.5 rounded-lg bg-indigo-50 text-indigo-700 font-extrabold flex items-center justify-center text-[10px] uppercase">
                      {player.name.substring(0, 2)}
                    </div>

                    <div>
                      <p className="font-bold text-slate-700">{player.name}</p>
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${player.badgeColor}`}>
                        {player.badge}
                      </span>
                    </div>
                  </div>

                  <span className="font-extrabold text-slate-800">{player.xp.toLocaleString()} XP</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
