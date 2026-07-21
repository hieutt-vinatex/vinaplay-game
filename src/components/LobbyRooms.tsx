import React, { useState } from "react";
import { 
  Plus, 
  Users, 
  Lock, 
  Unlock, 
  Search, 
  PlusCircle, 
  RefreshCw, 
  Sparkles, 
  Trophy,
  Filter,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Room } from "../types";
import { playClickSound, playSuccessSound } from "../utils/audio";

interface LobbyRoomsProps {
  rooms: Room[];
  searchQuery: string;
  onJoinRoom: (roomId: string) => void;
  onCreateRoom: (roomName: string, gameId: string) => void;
  soundEnabled: boolean;
}

export default function LobbyRooms({
  rooms,
  searchQuery,
  onJoinRoom,
  onCreateRoom,
  soundEnabled
}: LobbyRoomsProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [selectedGameId, setSelectedGameId] = useState("word-chain");
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [isPrivate, setIsPrivate] = useState(false);

  // Filter based on search query
  const filteredRooms = rooms.filter(room => {
    if (!searchQuery) return true;
    return room.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           room.gameTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
           room.host.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleCreateRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    if (soundEnabled) playSuccessSound();
    onCreateRoom(newRoomName.trim(), selectedGameId);
    setNewRoomName("");
    setShowCreateModal(false);
  };

  const handleOpenCreateModal = () => {
    if (soundEnabled) playClickSound();
    setNewRoomName(`Đấu Trường Của ${Math.floor(100 + Math.random() * 900)}`);
    setShowCreateModal(true);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6 bg-gradient-to-tr from-slate-50/50 via-white to-sky-50/35" id="lobby-view-container">
      
      {/* Upper info card */}
      <div className="w-full flex items-center justify-between flex-wrap gap-4 bg-white/70 backdrop-blur-md border border-slate-100 p-5 rounded-3xl shadow-sm">
        <div id="lobby-stats-summary">
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <Users className="w-5.5 h-5.5 text-pink-500" />
            Đấu Phòng Phòng Chờ (Lobby)
          </h3>
          <p className="text-xs text-slate-400">Tham gia phòng chơi trực tuyến có sẵn hoặc tự mở sàn đấu của riêng bạn</p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          id="open-create-room-btn"
          className="px-5 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:shadow-lg hover:shadow-indigo-200 hover:scale-103 text-white text-xs font-black rounded-2xl transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tạo phòng đấu mới
        </button>
      </div>

      {/* Grid of rooms */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="rooms-grid">
        {filteredRooms.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white border border-slate-100 rounded-3xl p-6">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-2 animate-bounce" />
            <p className="text-slate-500 font-bold text-sm">Không tìm thấy phòng chơi trực tuyến nào phù hợp.</p>
            <p className="text-xs text-slate-400 mt-1">Hãy nhấn "Tạo phòng đấu mới" để làm người tiên phong!</p>
          </div>
        ) : (
          filteredRooms.map((room) => (
            <motion.div
              key={room.id}
              whileHover={{ y: -4 }}
              id={`room-box-${room.id}`}
              className="bg-white rounded-3xl border border-slate-100/80 p-5 space-y-4 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                      {room.name}
                      {room.isPrivate ? (
                        <Lock className="w-3.5 h-3.5 text-slate-400" title="Phòng riêng tư" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5 text-emerald-400" title="Phòng công khai" />
                      )}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">ID: #{room.id}</p>
                  </div>

                  <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                    room.status === "playing" 
                      ? "bg-amber-50 text-amber-600 border border-amber-100/50" 
                      : "bg-emerald-50 text-emerald-600 border border-emerald-100/50"
                  }`}>
                    {room.status === "playing" ? "Đang đấu" : "Đang chờ"}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-2xl flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Trò chơi:</span>
                  <span className="text-slate-800">{room.gameTitle}</span>
                </div>

                <div className="flex items-center gap-2.5 text-xs text-slate-400">
                  <div className="w-6 h-6 rounded bg-indigo-50 flex items-center justify-center font-bold text-[10px] text-indigo-600 uppercase">
                    {room.host.substring(0, 2)}
                  </div>
                  <span>Chủ phòng: <strong className="text-slate-600 font-semibold">{room.host}</strong></span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-50 pt-3.5 mt-2">
                <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-xl">
                  👥 {room.playersCount} / {room.maxPlayers} Đấu sĩ
                </span>

                <button
                  onClick={() => onJoinRoom(room.id)}
                  disabled={room.status === "playing" || room.playersCount >= room.maxPlayers}
                  className={`px-4.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                    room.status === "playing"
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white shadow hover:shadow-md hover:translate-y-[-1px]"
                  }`}
                >
                  Vào chơi
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Creation Modal Overlay */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 max-w-md w-full p-7 space-y-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-50">
                <h4 className="text-md font-black text-slate-800 flex items-center gap-1.5">
                  <PlusCircle className="w-5 h-5 text-indigo-600" />
                  Mở Phòng Đấu Mới
                </h4>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  Hủy
                </button>
              </div>

              <form onSubmit={handleCreateRoomSubmit} className="space-y-4">
                
                {/* Room Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-600 uppercase tracking-wider">Tên Phòng</label>
                  <input
                    type="text"
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    required
                    maxLength={30}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-xs font-bold text-slate-700"
                  />
                </div>

                {/* Selected Game */}
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-600 uppercase tracking-wider">Lựa Chọn Trò Chơi</label>
                  <select
                    value={selectedGameId}
                    onChange={(e) => setSelectedGameId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-xs font-bold text-slate-700"
                  >
                    <option value="word-chain">Nối Từ Ghép Việt (Live Play)</option>
                    <option value="vua-tieng-viet">Vua Tiếng Việt (Sắp có)</option>
                    <option value="tim-tu">Tìm Từ Ẩn (Sắp có)</option>
                  </select>
                </div>

                {/* Private switch */}
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                  <div>
                    <p className="text-xs font-bold text-slate-700">Chế độ riêng tư (Private)</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Chỉ người có liên kết mới có thể vào phòng</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(e) => setIsPrivate(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                  />
                </div>

                <div className="pt-3 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow transition-all hover:scale-103"
                  >
                    Mở sàn đấu ngay!
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-3 border border-slate-200 text-slate-500 font-bold text-xs rounded-xl transition-all hover:bg-slate-50"
                  >
                    Đóng
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
