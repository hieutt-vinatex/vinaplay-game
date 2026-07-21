import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import WordChainGame from "./components/WordChainGame";
import LobbyRooms from "./components/LobbyRooms";
import LeaderboardPage from "./components/LeaderboardPage";
import ProfilePage from "./components/ProfilePage";
import { Game, Room, LeaderboardEntry, DailyQuest } from "./types";
import { playClickSound, playSuccessSound } from "./utils/audio";
import { motion, AnimatePresence } from "motion/react";
import { X, Volume2, Sparkles, AlertCircle, RefreshCw } from "lucide-react";

// Initial static seed data
const INITIAL_GAMES: Game[] = [
  {
    id: "word-chain",
    title: "Nối Từ",
    vietnameseTitle: "Nối Từ Ghép Việt",
    description: "Trò chơi đấu trí nối từ tiếng Việt truyền thống cực kỳ gay cấn. Sử dụng vốn từ phong phú để đối đáp và loại bỏ đối thủ.",
    category: "word",
    iconName: "Brain",
    rating: 4.9,
    activePlayers: 4210,
    difficulty: "Trung bình",
    gradient: "from-blue-600 via-indigo-600 to-purple-600",
    badge: "Hot Live"
  },
  {
    id: "vua-tieng-viet",
    title: "Vua Tiếng Việt",
    vietnameseTitle: "Vua Tiếng Việt (Sắp có)",
    description: "Sắp xếp các chữ cái xáo trộn thành câu từ có nghĩa chuẩn xác nhất. Thách thức ngữ pháp Tiếng Việt diệu kỳ.",
    category: "word",
    iconName: "Sparkles",
    rating: 4.8,
    activePlayers: 1820,
    difficulty: "Khó",
    gradient: "from-purple-500 to-indigo-500",
    badge: "Sắp Ra Mắt"
  },
  {
    id: "tim-tu-an",
    title: "Tìm Từ Ẩn",
    vietnameseTitle: "Tìm Từ Ẩn Trí Tuệ (Sắp có)",
    description: "Tìm kiếm các từ ghép Tiếng Việt ẩn náu trong ma trận chữ cái. Rèn luyện sự tinh tường cho trẻ em và người lớn.",
    category: "puzzle",
    iconName: "Search",
    rating: 4.7,
    activePlayers: 940,
    difficulty: "Dễ",
    gradient: "from-cyan-400 to-blue-500",
    badge: "Mới"
  },
  {
    id: "giai-do-nhanh",
    title: "Giải Đố Nhanh",
    vietnameseTitle: "Đố Vui Ca Dao Tục Ngữ (Sắp có)",
    description: "Giải nghĩa các câu đố mẹo, thành ngữ, ca dao tục ngữ Việt Nam đầy ý vị. Kết nối truyền thống tốt đẹp.",
    category: "puzzle",
    iconName: "HelpCircle",
    rating: 4.6,
    activePlayers: 1120,
    difficulty: "Trung bình",
    gradient: "from-amber-400 to-orange-500",
    badge: "Phổ Biến"
  }
];

const INITIAL_ROOMS: Room[] = [
  { id: "101", name: "Sân Đấu Cao Thủ Từ Vựng", gameId: "word-chain", gameTitle: "Nối Từ Ghép Việt", host: "Minh Quân", hostAvatar: "MQ", playersCount: 3, maxPlayers: 4, status: "waiting", isPrivate: false },
  { id: "102", name: "Đại Sảnh Vua Tiếng Việt", gameId: "vua-tieng-viet", gameTitle: "Vua Tiếng Việt (Sắp có)", host: "Bảo Lâm", hostAvatar: "BL", playersCount: 2, maxPlayers: 2, status: "playing", isPrivate: false },
  { id: "103", name: "Tìm Từ Giao Lưu Học Hỏi", gameId: "tim-tu-an", gameTitle: "Tìm Từ Ẩn", host: "Thảo Vy", hostAvatar: "TV", playersCount: 1, maxPlayers: 4, status: "waiting", isPrivate: true }
];

const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Hoàng Long", avatar: "HL", xp: 12450, winRate: "84.2%", badge: "Huyền Thoại", badgeColor: "bg-amber-100 text-amber-800" },
  { rank: 2, name: "Thảo Vy", avatar: "TV", xp: 10840, winRate: "78.5%", badge: "Đại Cao Thủ", badgeColor: "bg-purple-100 text-purple-800" },
  { rank: 3, name: "Minh Quân", avatar: "MQ", xp: 9530, winRate: "72.1%", badge: "Cao Thủ", badgeColor: "bg-indigo-100 text-indigo-800" },
  { rank: 4, name: "Bảo Lâm", avatar: "BL", xp: 8210, winRate: "68.0%", badge: "Kim Cương V", badgeColor: "bg-blue-100 text-blue-800" },
  { rank: 5, name: "Khánh Linh", avatar: "KL", xp: 7600, winRate: "64.8%", badge: "Bạch Kim I", badgeColor: "bg-teal-100 text-teal-800" },
  { rank: 6, name: "Quốc Anh", avatar: "QA", xp: 6920, winRate: "59.4%", badge: "Bạch Kim II", badgeColor: "bg-teal-100 text-teal-800" },
  { rank: 7, name: "Phương Thảo", avatar: "PT", xp: 5410, winRate: "55.2%", badge: "Vàng III", badgeColor: "bg-yellow-100 text-yellow-800" },
];

const INITIAL_QUESTS: DailyQuest[] = [
  { id: "q1", title: "Nối 15 từ ghép hợp lệ", reward: "150 Vàng", progress: 12, target: 15, completed: false },
  { id: "q2", title: "Đạt chuỗi Combo x5", reward: "50 Đá Quý", progress: 3, target: 5, completed: false },
  { id: "q3", title: "Thi đấu 1 ván bất kỳ", reward: "100 Vàng", progress: 0, target: 1, completed: false }
];

export default function App() {
  // Navigation
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [isPlayingWordChain, setIsPlayingWordChain] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // User States (With Local Storage cache)
  const [userNickname, setUserNickname] = useState<string>(() => {
    return localStorage.getItem("userNickname") || "Đấu Sĩ Việt";
  });
  const [userLevel, setUserLevel] = useState<number>(() => {
    return parseInt(localStorage.getItem("userLevel") || "5");
  });
  const [userXp, setUserXp] = useState<number>(() => {
    return parseInt(localStorage.getItem("userXp") || "45");
  });
  const [coins, setCoins] = useState<number>(() => {
    return parseInt(localStorage.getItem("coins") || "1250");
  });
  const [gems, setGems] = useState<number>(() => {
    return parseInt(localStorage.getItem("gems") || "85");
  });
  const [trophies, setTrophies] = useState<number>(() => {
    return parseInt(localStorage.getItem("trophies") || "420");
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const cached = localStorage.getItem("soundEnabled");
    return cached === null ? true : cached === "true";
  });

  // Lists Data States
  const [games] = useState<Game[]>(INITIAL_GAMES);
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);
  const [quests, setQuests] = useState<DailyQuest[]>(INITIAL_QUESTS);

  // System Settings Modal Overlay
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showLevelUpAlert, setShowLevelUpAlert] = useState<boolean>(false);

  // Save to LocalStorage on updates
  useEffect(() => {
    localStorage.setItem("userNickname", userNickname);
  }, [userNickname]);

  useEffect(() => {
    localStorage.setItem("userLevel", userLevel.toString());
  }, [userLevel]);

  useEffect(() => {
    localStorage.setItem("userXp", userXp.toString());
  }, [userXp]);

  useEffect(() => {
    localStorage.setItem("coins", coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem("gems", gems.toString());
  }, [gems]);

  useEffect(() => {
    localStorage.setItem("trophies", trophies.toString());
  }, [trophies]);

  useEffect(() => {
    localStorage.setItem("soundEnabled", soundEnabled.toString());
  }, [soundEnabled]);

  const handlePlayGame = (gameId: string) => {
    if (gameId === "word-chain") {
      setIsPlayingWordChain(true);
      // Increment play quest progress
      setQuests(prev => prev.map(q => q.id === "q3" ? { ...q, progress: 1 } : q));
    } else {
      alert(`Trò chơi "${INITIAL_GAMES.find(g => g.id === gameId)?.vietnameseTitle}" đang được phát triển nâng cấp và sẽ ra mắt trong quý này!`);
    }
  };

  const handleAddRewards = (addedGold: number, addedGems: number, addedXp: number) => {
    setCoins(prev => prev + addedGold);
    setGems(prev => prev + addedGems);
    
    // Add XP & check Level up
    let nextXp = userXp + addedXp;
    let nextLevel = userLevel;
    
    // Simple 100 XP per level model
    while (nextXp >= 100) {
      nextXp -= 100;
      nextLevel += 1;
      setShowLevelUpAlert(true);
      if (soundEnabled) playSuccessSound();
    }
    
    setUserXp(nextXp);
    setUserLevel(nextLevel);
    setTrophies(prev => prev + Math.floor(addedXp / 8));
  };

  const handleCreateRoom = (roomName: string, gameId: string) => {
    const newRoom: Room = {
      id: Math.floor(200 + Math.random() * 800).toString(),
      name: roomName,
      gameId: gameId,
      gameTitle: games.find(g => g.id === gameId)?.vietnameseTitle || "Chưa xác định",
      host: userNickname,
      hostAvatar: userNickname.substring(0, 2),
      playersCount: 1,
      maxPlayers: 4,
      status: "waiting",
      isPrivate: false
    };

    setRooms([newRoom, ...rooms]);
    setIsPlayingWordChain(true);
  };

  const handleJoinRoom = (roomId: string) => {
    const targetRoom = rooms.find(r => r.id === roomId);
    if (!targetRoom) return;

    // Simulate joining room
    setRooms(prev => prev.map(r => r.id === roomId ? { ...r, playersCount: Math.min(r.maxPlayers, r.playersCount + 1) } : r));
    setIsPlayingWordChain(true);
  };

  const handleClaimQuestReward = (questId: string) => {
    if (soundEnabled) playSuccessSound();
    
    const quest = quests.find(q => q.id === questId);
    if (!quest) return;

    if (quest.reward.includes("Vàng")) {
      const rewardAmt = parseInt(quest.reward);
      setCoins(prev => prev + rewardAmt);
    } else if (quest.reward.includes("Đá Quý")) {
      const rewardAmt = parseInt(quest.reward);
      setGems(prev => prev + rewardAmt);
    }

    setQuests(prev => prev.map(q => q.id === questId ? { ...q, completed: true } : q));
  };

  const handleResetSystemData = () => {
    if (soundEnabled) playClickSound();
    if (confirm("Bạn có chắc chắn muốn thiết lập lại toàn bộ thông số trò chơi của mình về mặc định không?")) {
      setUserNickname("Đấu Sĩ Việt");
      setUserLevel(1);
      setUserXp(10);
      setCoins(500);
      setGems(20);
      setTrophies(50);
      setQuests(INITIAL_QUESTS);
      setShowSettingsModal(false);
      alert("Đã hoàn tất thiết lập lại thông số!");
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-800 font-sans overflow-hidden">
      
      {/* Sidebar navigation */}
      <Sidebar 
        currentTab={isPlayingWordChain ? "active-game" : currentTab}
        setCurrentTab={setCurrentTab}
        userNickname={userNickname}
        userLevel={userLevel}
        userXp={userXp}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onOpenSettings={() => setShowSettingsModal(true)}
      />

      {/* Main viewport frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Header bar */}
        {!isPlayingWordChain && (
          <Header 
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            coins={coins}
            gems={gems}
            trophies={trophies}
            userNickname={userNickname}
            currentTab={currentTab}
            soundEnabled={soundEnabled}
            onOpenSettings={() => setShowSettingsModal(true)}
            onNavigateToTab={setCurrentTab}
          />
        )}

        {/* Dynamic sub-view router */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {isPlayingWordChain ? (
            <WordChainGame 
              userNickname={userNickname}
              onExit={() => setIsPlayingWordChain(false)}
              onAddRewards={handleAddRewards}
              soundEnabled={soundEnabled}
            />
          ) : currentTab === "home" ? (
            <Dashboard 
              searchQuery={searchQuery}
              games={games}
              rooms={rooms}
              leaderboard={leaderboard}
              quests={quests}
              onPlayGame={handlePlayGame}
              onCreateRoom={(gameId) => handleCreateRoom(`Thách đấu cùng ${userNickname}`, gameId)}
              onJoinRoom={handleJoinRoom}
              soundEnabled={soundEnabled}
              onClaimQuestReward={handleClaimQuestReward}
              onNavigateToTab={setCurrentTab}
            />
          ) : currentTab === "games" ? (
            <Dashboard 
              searchQuery={searchQuery}
              games={games}
              rooms={rooms}
              leaderboard={leaderboard}
              quests={quests}
              onPlayGame={handlePlayGame}
              onCreateRoom={(gameId) => handleCreateRoom(`Đấu trường ${games.find(g => g.id === gameId)?.title}`, gameId)}
              onJoinRoom={handleJoinRoom}
              soundEnabled={soundEnabled}
              onClaimQuestReward={handleClaimQuestReward}
              onNavigateToTab={setCurrentTab}
            />
          ) : currentTab === "rooms" ? (
            <LobbyRooms 
              rooms={rooms}
              searchQuery={searchQuery}
              onJoinRoom={handleJoinRoom}
              onCreateRoom={(roomName, gameId) => handleCreateRoom(roomName, gameId)}
              soundEnabled={soundEnabled}
            />
          ) : currentTab === "leaderboard" ? (
            <LeaderboardPage 
              leaderboard={leaderboard}
              searchQuery={searchQuery}
              soundEnabled={soundEnabled}
            />
          ) : currentTab === "profile" ? (
            <ProfilePage 
              userNickname={userNickname}
              setUserNickname={setUserNickname}
              userLevel={userLevel}
              userXp={userXp}
              coins={coins}
              gems={gems}
              soundEnabled={soundEnabled}
            />
          ) : (
            <div className="p-8 text-center font-bold">Lỗi không tìm thấy trang!</div>
          )}
        </div>

      </div>

      {/* Global Settings Modal */}
      <AnimatePresence>
        {showSettingsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 max-w-md w-full p-6 space-y-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <h4 className="text-md font-black text-slate-800">Cài Đặt Hệ Thống</h4>
                <button 
                  onClick={() => setShowSettingsModal(false)}
                  className="p-1 rounded hover:bg-slate-50 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-bold text-slate-600">
                
                {/* Sounds volume */}
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl">
                  <div>
                    <p className="text-slate-700">Âm thanh hiệu ứng</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Tiếng bíp, chuông báo thắng cuộc, nhạc đếm ngược</p>
                  </div>
                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                      soundEnabled ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {soundEnabled ? "Đang Bật" : "Đã Tắt"}
                  </button>
                </div>

                {/* Info credentials */}
                <div className="p-3.5 bg-indigo-50 text-indigo-700 rounded-2xl space-y-1.5 border border-indigo-100/40">
                  <p className="text-indigo-800 flex items-center gap-1.5 font-black text-[11px] uppercase tracking-wide">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 fill-indigo-500" />
                    Bản quyền Việt Game Hub 2026
                  </p>
                  <p className="font-medium text-[11px] leading-relaxed">
                    VinaPlay tự hào đem lại trải nghiệm học thuật, giải trí trí tuệ lành mạnh, phát triển kho từ điển Tiếng Việt phong phú cho mọi gia đình.
                  </p>
                </div>

                {/* Reset button */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    onClick={handleResetSystemData}
                    className="px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors rounded-xl text-[11px] font-bold"
                  >
                    Đặt lại thông số dữ liệu
                  </button>
                  <button
                    onClick={() => setShowSettingsModal(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[11px] transition-colors"
                  >
                    Đóng
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Level Up Congratulation Alert */}
      <AnimatePresence>
        {showLevelUpAlert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 max-w-sm w-full p-8 text-center space-y-5 shadow-2xl relative overflow-hidden"
            >
              {/* Confetti element simulation */}
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
              
              <div className="w-18 h-18 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 text-white border-4 border-white shadow-lg flex items-center justify-center font-black text-3xl mx-auto animate-bounce">
                🎉
              </div>

              <div className="space-y-1.5">
                <h4 className="text-xl font-black text-slate-800">Thăng Cấp Đấu Sĩ!</h4>
                <p className="text-xs text-slate-400">Bạn đã chính thức vượt cấp độ mới</p>
              </div>

              <p className="text-3xl font-black bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 bg-clip-text text-transparent">
                CẤP ĐỘ {userLevel}
              </p>

              <p className="text-xs text-slate-500 leading-relaxed">
                Xin chúc mừng! Khả năng từ vựng đỉnh cao của bạn đã được khẳng định. Bạn mở khóa thêm danh hiệu mới và nhận <strong className="text-amber-500">+200 Vàng</strong>!
              </p>

              <button
                onClick={() => {
                  setCoins(prev => prev + 200);
                  setShowLevelUpAlert(false);
                }}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow transition-all hover:scale-103"
              >
                Nhận quà & Tiếp tục
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
