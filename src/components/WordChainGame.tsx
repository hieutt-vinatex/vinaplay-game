import React, { useState, useEffect, useRef } from "react";
import {
  Copy,
  Check,
  Crown,
  Wifi,
  LogOut,
  PenLine,
  Lightbulb,
  SkipForward,
  Send,
  Trophy,
  Award,
  Zap,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  playSuccessSound,
  playErrorSound,
  playClickSound,
  playCountdownSound
} from "../utils/audio";

interface WordChainGameProps {
  userNickname: string;
  onExit: () => void;
  onAddRewards: (gold: number, gems: number, xp: number) => void;
  soundEnabled: boolean;
}

// A "tiếng" (syllable) blank puzzle chain. Each word is a 2-syllable Vietnamese
// compound. The LAST syllable of a word equals the FIRST syllable of the next
// word, so solving one word reveals the first syllable of the following word.
interface ChainWord {
  first: string; // revealed first syllable
  answer: string; // the missing syllable the player must type
  meaning: string; // clue describing the whole compound word
}

const WORD_CHAINS: ChainWord[][] = [
  [
    { first: "non", answer: "sông", meaning: "Núi và sông, chỉ chung cảnh đất nước quê hương." },
    { first: "sông", answer: "núi", meaning: "Sông và núi, biểu tượng của giang sơn." },
    { first: "núi", answer: "rừng", meaning: "Vùng núi non và rừng cây rộng lớn." },
    { first: "rừng", answer: "xanh", meaning: "Khu rừng cây cối tươi tốt, xanh mướt." },
    { first: "xanh", answer: "tươi", meaning: "Xanh và tươi mới, tràn đầy sức sống." },
    { first: "tươi", answer: "cười", meaning: "Vẻ mặt vui vẻ, rạng rỡ." },
    { first: "cười", answer: "vui", meaning: "Cười đùa vui vẻ, hạnh phúc." },
    { first: "vui", answer: "vẻ", meaning: "Trạng thái vui sướng, thoải mái." },
    { first: "vẻ", answer: "vang", meaning: "Rạng rỡ, đáng tự hào, hãnh diện." },
    { first: "vang", answer: "dội", meaning: "Âm thanh lớn, tiếng tăm lừng lẫy." }
  ],
  [
    { first: "hoa", answer: "hồng", meaning: "Loài hoa đẹp, biểu tượng của tình yêu." },
    { first: "hồng", answer: "hào", meaning: "Nước da hồng hào, khỏe mạnh." },
    { first: "hào", answer: "hùng", meaning: "Khí thế mạnh mẽ, oai phong lẫm liệt." },
    { first: "hùng", answer: "vĩ", meaning: "To lớn, tráng lệ, đồ sộ." },
    { first: "vĩ", answer: "đại", meaning: "Lớn lao, cao cả, phi thường." },
    { first: "đại", answer: "dương", meaning: "Vùng biển lớn mênh mông." },
    { first: "dương", answer: "gian", meaning: "Cõi trần, thế giới của người sống." },
    { first: "gian", answer: "nan", meaning: "Khó khăn, vất vả, gian khổ." },
    { first: "nan", answer: "giải", meaning: "Khó giải quyết, hóc búa." },
    { first: "giải", answer: "thoát", meaning: "Thoát khỏi ràng buộc, được tự do." }
  ],
  [
    { first: "bình", answer: "minh", meaning: "Lúc mặt trời mọc, sáng sớm tinh mơ." },
    { first: "minh", answer: "mẫn", meaning: "Sáng suốt, thông tuệ, nhanh nhạy." },
    { first: "mẫn", answer: "cảm", meaning: "Nhạy cảm, dễ rung động." },
    { first: "cảm", answer: "động", meaning: "Xúc động, rung động trong lòng." },
    { first: "động", answer: "lực", meaning: "Sức thúc đẩy hành động." },
    { first: "lực", answer: "lượng", meaning: "Sức mạnh, đội ngũ, số lượng sức người." },
    { first: "lượng", answer: "giác", meaning: "Ngành toán học về góc và tam giác." },
    { first: "giác", answer: "quan", meaning: "Cơ quan cảm nhận của cơ thể." },
    { first: "quan", answer: "sát", meaning: "Nhìn nhận, theo dõi kỹ lưỡng." },
    { first: "sát", answer: "cánh", meaning: "Kề vai sát cánh, cùng nhau hành động." }
  ]
];

interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isYou: boolean;
  ready: boolean;
  score: number;
}

interface RoomSettings {
  topic: string;
  gameMode: string;
  difficulty: "Dễ" | "Trung bình" | "Khó";
  wordsPerChain: number;
  maxPlayers: number;
  rounds: number;
  timePerRound: number; // 0 = unlimited
  allowSkip: boolean;
  allowNoDiacritics: boolean;
}

const BOT_NAMES = ["Minh Quân", "Thảo Vy", "Bảo Lâm", "Khánh Linh", "Quốc Anh", "Phương Thảo"];
const BOT_GRADIENTS = [
  "from-purple-500 to-indigo-600",
  "from-pink-500 to-rose-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-cyan-500 to-blue-500"
];

function stripDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

function makeRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function WordChainGame({
  userNickname,
  onExit,
  onAddRewards,
  soundEnabled
}: WordChainGameProps) {
  const [phase, setPhase] = useState<"lobby" | "playing" | "finished">("lobby");

  // Lobby state
  const [roomCode] = useState<string>(() => makeRoomCode());
  const [copied, setCopied] = useState(false);
  const [players, setPlayers] = useState<Player[]>(() => [
    { id: "you", name: userNickname, isHost: true, isYou: true, ready: true, score: 0 }
  ]);
  const [settings, setSettings] = useState<RoomSettings>({
    topic: "Tổng hợp",
    gameMode: "Hệ thống tạo chuỗi từ",
    difficulty: "Trung bình",
    wordsPerChain: 8,
    maxPlayers: 4,
    rounds: 3,
    timePerRound: 0,
    allowSkip: true,
    allowNoDiacritics: true
  });

  // Active game state
  const [currentRound, setCurrentRound] = useState(1);
  const [chain, setChain] = useState<ChainWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [roundScore, setRoundScore] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0); // hints used this round (max 3)
  const [wordHintLetters, setWordHintLetters] = useState(0); // letters revealed for current word
  const [timeLeft, setTimeLeft] = useState(0);
  const [finalReward, setFinalReward] = useState<{ gold: number; gems: number; xp: number } | null>(null);

  const wordStartRef = useRef<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const botScoreRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const MAX_HINTS = 3;

  // Simulate other players joining the lobby over time (up to maxPlayers)
  useEffect(() => {
    if (phase !== "lobby") return;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    const scheduleJoin = (slot: number) => {
      const joinDelay = 1800 + slot * 2200;
      timeouts.push(
        setTimeout(() => {
          setPlayers((prev) => {
            if (prev.length >= settings.maxPlayers) return prev;
            const name = BOT_NAMES[slot % BOT_NAMES.length];
            if (prev.some((p) => p.name === name)) return prev;
            if (soundEnabled) playClickSound();
            return [
              ...prev,
              { id: `bot-${slot}`, name, isHost: false, isYou: false, ready: false, score: 0 }
            ];
          });
          // Bot becomes ready shortly after joining
          timeouts.push(
            setTimeout(() => {
              setPlayers((prev) =>
                prev.map((p) => (p.id === `bot-${slot}` ? { ...p, ready: true } : p))
              );
              if (soundEnabled) playSuccessSound();
            }, 1400)
          );
        }, joinDelay)
      );
    };

    for (let slot = 0; slot < settings.maxPlayers - 1; slot++) {
      scheduleJoin(slot);
    }

    return () => timeouts.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, settings.maxPlayers]);

  // Per-round countdown timer (only when a time limit is set)
  useEffect(() => {
    if (phase !== "playing" || settings.timePerRound <= 0) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (soundEnabled) playErrorSound();
          advanceRound();
          return 0;
        }
        if (prev <= 4 && soundEnabled) playCountdownSound();
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentRound, settings.timePerRound]);

  // Simulate opponents scoring during the round to keep the scoreboard lively
  useEffect(() => {
    if (phase !== "playing") return;
    botScoreRef.current = setInterval(() => {
      setPlayers((prev) =>
        prev.map((p) => {
          if (p.isYou) return p;
          // Roughly one word solved every couple ticks
          if (Math.random() < 0.6) {
            const gain = 40 + Math.floor(Math.random() * 55);
            return { ...p, score: p.score + gain };
          }
          return p;
        })
      );
    }, 2600);
    return () => {
      if (botScoreRef.current) clearInterval(botScoreRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const readyCount = players.filter((p) => p.ready).length;
  const canStart = players.length >= 2;

  const handleCopyCode = () => {
    if (soundEnabled) playClickSound();
    try {
      navigator.clipboard?.writeText(roomCode);
    } catch (e) {
      /* clipboard unavailable */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const startRound = (roundNum: number) => {
    const source = WORD_CHAINS[(roundNum - 1) % WORD_CHAINS.length];
    const length = Math.min(settings.wordsPerChain, source.length);
    setChain(source.slice(0, length));
    setCurrentIndex(0);
    setRoundScore(0);
    setHintsUsed(0);
    setWordHintLetters(0);
    setInput("");
    setFeedback(null);
    wordStartRef.current = Date.now();
    if (settings.timePerRound > 0) setTimeLeft(settings.timePerRound);
  };

  const handleStartGame = () => {
    if (!canStart) return;
    if (soundEnabled) playClickSound();
    setCurrentRound(1);
    setPhase("playing");
    startRound(1);
  };

  const goToNextWord = (nextIndex: number) => {
    setCurrentIndex(nextIndex);
    setWordHintLetters(0);
    setInput("");
    wordStartRef.current = Date.now();
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const advanceRound = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (currentRound >= settings.rounds) {
      finishGame();
    } else {
      const next = currentRound + 1;
      setCurrentRound(next);
      startRound(next);
    }
  };

  const finishGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (botScoreRef.current) clearInterval(botScoreRef.current);
    const you = players.find((p) => p.isYou);
    const myScore = you ? you.score : 0;
    const gold = Math.max(50, Math.floor(myScore * 0.4));
    const gems = Math.max(5, Math.floor(myScore * 0.05));
    const xp = Math.max(100, Math.floor(myScore * 0.8));
    setFinalReward({ gold, gems, xp });
    setPhase("finished");
    onAddRewards(gold, gems, xp);
    if (soundEnabled) playSuccessSound();
  };

  const currentWord = chain[currentIndex];

  const awardCurrentWord = () => {
    const elapsed = (Date.now() - wordStartRef.current) / 1000;
    const speedBonus = Math.max(0, Math.min(50, Math.round(50 * (1 - elapsed / 12))));
    const hintPenalty = wordHintLetters * 18;
    const pts = Math.max(10, 50 + speedBonus - hintPenalty);
    setRoundScore((prev) => prev + pts);
    setPlayers((prev) => prev.map((p) => (p.isYou ? { ...p, score: p.score + pts } : p)));
    return { pts, speedBonus };
  };

  const proceedAfterSolve = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex >= chain.length) {
      // Round complete
      setTimeout(() => advanceRound(), 650);
    } else {
      goToNextWord(nextIndex);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phase !== "playing" || !currentWord) return;
    const guess = input.trim().toLowerCase();
    if (!guess) return;

    const target = currentWord.answer.toLowerCase();
    const matched = settings.allowNoDiacritics
      ? stripDiacritics(guess) === stripDiacritics(target)
      : guess === target;

    if (matched) {
      if (soundEnabled) playSuccessSound();
      const { pts, speedBonus } = awardCurrentWord();
      setFeedback({
        text: `Chính xác! "${currentWord.first} ${currentWord.answer}" (+${pts} điểm${
          speedBonus > 0 ? `, thưởng tốc độ +${speedBonus}` : ""
        })`,
        isError: false
      });
      proceedAfterSolve();
    } else {
      if (soundEnabled) playErrorSound();
      setFeedback({ text: "Chưa đúng, thử lại tiếng còn thiếu nhé!", isError: true });
    }
  };

  const handleHint = () => {
    if (!currentWord || hintsUsed >= MAX_HINTS) return;
    if (soundEnabled) playClickSound();
    const nextLetters = Math.min(wordHintLetters + 1, currentWord.answer.length);
    setWordHintLetters(nextLetters);
    setHintsUsed((prev) => prev + 1);
    setFeedback({
      text: `Gợi ý: tiếng cần tìm bắt đầu bằng "${currentWord.answer.slice(0, nextLetters).toUpperCase()}…"`,
      isError: false
    });
  };

  const handleSkip = () => {
    if (!settings.allowSkip || !currentWord) return;
    if (soundEnabled) playClickSound();
    setFeedback({
      text: `Đã bỏ qua. Đáp án là "${currentWord.first} ${currentWord.answer}".`,
      isError: true
    });
    proceedAfterSolve();
  };

  const handleLeave = () => {
    if (soundEnabled) playClickSound();
    onExit();
  };

  const rankedPlayers = [...players].sort((a, b) => b.score - a.score);

  const updateSetting = <K extends keyof RoomSettings>(key: K, value: RoomSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gradient-to-tr from-indigo-50/30 via-white to-purple-50/20">
      {/* Game top bar (shared by all phases) */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
            <PenLine className="w-4.5 h-4.5" />
          </div>
          <h2 className="text-lg md:text-xl font-black text-slate-800">Nối Từ Ghép Việt</h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleLeave}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-sm text-xs font-bold transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Rời phòng
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 text-xs font-bold">
            <Wifi className="w-3.5 h-3.5" />
            Đã kết nối
          </span>
        </div>
      </div>

      {/* ============ LOBBY ============ */}
      {phase === "lobby" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start max-w-6xl">
          {/* Left: Room code + players */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 space-y-6">
            {/* Room code */}
            <div className="flex items-center justify-between gap-3 bg-slate-50/70 border border-slate-100 rounded-2xl p-4">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Mã phòng</p>
                <p className="text-2xl font-black text-indigo-600 tracking-[0.25em] mt-0.5">{roomCode}</p>
              </div>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 text-xs font-bold transition-all shadow-sm shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Đã chép" : "Sao chép"}
              </button>
            </div>

            {/* Players */}
            <div className="space-y-3">
              <h3 className="text-base font-black text-slate-800">
                Người chơi ({players.length}/{settings.maxPlayers})
              </h3>

              <div className="space-y-2.5">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 bg-white border border-slate-100 rounded-2xl px-3.5 py-3 shadow-sm"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-800">{p.name}</span>
                      {p.isYou && (
                        <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600">
                          Bạn
                        </span>
                      )}
                      {p.isHost && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-50 text-amber-600">
                          <Crown className="w-2.5 h-2.5" /> Host
                        </span>
                      )}
                    </div>
                    {p.ready ? (
                      <span className="text-[11px] font-extrabold text-emerald-600 shrink-0">Sẵn sàng</span>
                    ) : (
                      <span className="text-[11px] font-extrabold text-slate-400 shrink-0 animate-pulse">Chờ</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Host start button */}
            <div className="space-y-2.5 pt-1">
              <button
                onClick={handleStartGame}
                disabled={!canStart}
                className={`w-full py-3.5 rounded-2xl text-sm font-black transition-all ${
                  canStart
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-100 hover:shadow-lg hover:shadow-indigo-200 hover:-translate-y-0.5"
                    : "bg-indigo-300 text-white/90 cursor-not-allowed"
                }`}
              >
                Bắt đầu chơi
              </button>
              {!canStart ? (
                <p className="text-center text-xs text-slate-400 font-medium">Cần tối thiểu 2 người để bắt đầu.</p>
              ) : (
                <p className="text-center text-xs text-slate-400 font-medium">
                  {readyCount}/{players.length} người đã sẵn sàng.
                </p>
              )}
              <button
                onClick={handleLeave}
                className="w-full py-3 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-bold transition-all"
              >
                Rời phòng
              </button>
            </div>
          </div>

          {/* Right: Room settings (host can edit) */}
          <div className="lg:col-span-3 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 space-y-5">
            <h3 className="text-lg font-black text-slate-800">Cài đặt phòng</h3>

            {/* Chủ đề */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Chủ đề</label>
              <select
                value={settings.topic}
                onChange={(e) => updateSetting("topic", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option>Tổng hợp</option>
                <option>Thiên nhiên</option>
                <option>Tình cảm</option>
                <option>Học đường</option>
              </select>
            </div>

            {/* Chế độ chơi */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Chế độ chơi</label>
              <select
                value={settings.gameMode}
                onChange={(e) => updateSetting("gameMode", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option>Hệ thống tạo chuỗi từ</option>
                <option>Người chơi tự nối</option>
              </select>
            </div>

            {/* Độ khó */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">Độ khó</label>
              <select
                value={settings.difficulty}
                onChange={(e) => updateSetting("difficulty", e.target.value as RoomSettings["difficulty"])}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option>Dễ</option>
                <option>Trung bình</option>
                <option>Khó</option>
              </select>
            </div>

            {/* Số từ mỗi chuỗi */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">
                Số từ mỗi chuỗi: <span className="text-slate-800 font-black">{settings.wordsPerChain}</span>
              </label>
              <input
                type="range"
                min={4}
                max={10}
                value={settings.wordsPerChain}
                onChange={(e) => updateSetting("wordsPerChain", parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Số người tối đa */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">
                Số người tối đa: <span className="text-slate-800 font-black">{settings.maxPlayers}</span>
              </label>
              <input
                type="range"
                min={2}
                max={6}
                value={settings.maxPlayers}
                onChange={(e) => updateSetting("maxPlayers", parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Số vòng */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">
                Số vòng: <span className="text-slate-800 font-black">{settings.rounds}</span>
              </label>
              <input
                type="range"
                min={1}
                max={6}
                value={settings.rounds}
                onChange={(e) => updateSetting("rounds", parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Thời gian mỗi vòng */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500">
                Thời gian mỗi vòng:{" "}
                <span className="text-slate-800 font-black">
                  {settings.timePerRound === 0 ? "Không giới hạn" : `${settings.timePerRound}s`}
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={180}
                step={10}
                value={settings.timePerRound}
                onChange={(e) => updateSetting("timePerRound", parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Checkboxes */}
            <div className="space-y-2.5 pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.allowSkip}
                  onChange={(e) => updateSetting("allowSkip", e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-700">Cho phép bỏ qua từ khó</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.allowNoDiacritics}
                  onChange={(e) => updateSetting("allowNoDiacritics", e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-700">Cho phép nhập không dấu</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ============ PLAYING ============ */}
      {phase === "playing" && currentWord && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start max-w-6xl">
          {/* Left: chain puzzle */}
          <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-5 md:p-6 space-y-5">
            {/* Round header */}
            <div className="flex items-center justify-between text-sm">
              <p className="font-bold text-slate-600">
                Vòng <span className="text-slate-900 font-black">{currentRound}</span>/{settings.rounds}
                <span className="text-slate-300 mx-1.5">·</span>
                <span className="text-slate-500 font-medium">Độ khó: {settings.difficulty}</span>
                {settings.timePerRound > 0 && (
                  <span className="inline-flex items-center gap-1 ml-2 text-indigo-600 font-bold">
                    <Clock className="w-3.5 h-3.5" /> {timeLeft}s
                  </span>
                )}
              </p>
              <p className="font-bold text-slate-500">
                Điểm vòng: <span className="text-indigo-600 font-black">{roundScore}</span>
              </p>
            </div>

            {/* Chain rows */}
            <div className="rounded-2xl border border-slate-100 overflow-hidden divide-y divide-slate-50">
              {chain.map((w, i) => {
                const solved = i < currentIndex;
                const isCurrent = i === currentIndex;
                const letter = String.fromCharCode(65 + i);
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                      isCurrent ? "bg-indigo-50/70" : solved ? "bg-emerald-50/30" : "bg-white"
                    }`}
                  >
                    <span
                      className={`w-6 text-sm font-black shrink-0 ${
                        isCurrent ? "text-indigo-600" : solved ? "text-emerald-500" : "text-slate-400"
                      }`}
                    >
                      {letter}
                    </span>

                    <div className="flex-1 flex items-center justify-center gap-2.5 text-base font-black">
                      {solved ? (
                        <>
                          <span className="text-slate-700">{w.first}</span>
                          <span className="text-slate-300">—</span>
                          <span className="text-emerald-600">{w.answer}</span>
                        </>
                      ) : isCurrent ? (
                        <>
                          <span className="text-slate-800">{w.first}</span>
                          <span className="text-slate-300">—</span>
                          <span className="tracking-[0.35em] text-indigo-500">
                            {w.answer.slice(0, wordHintLetters)}
                            {"_".repeat(Math.max(0, w.answer.length - wordHintLetters))}
                          </span>
                        </>
                      ) : (
                        <>
                          <span
                            className="inline-block w-8 h-4 rounded-sm border border-slate-200"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(45deg, #cbd5e1 0, #cbd5e1 2px, #eef2f6 2px, #eef2f6 5px)"
                            }}
                          />
                          <span className="text-slate-300">—</span>
                          <span className="tracking-[0.35em] text-slate-300">______</span>
                        </>
                      )}
                    </div>

                    {isCurrent && (
                      <span className="text-[11px] font-extrabold text-indigo-600 shrink-0">Đang giải</span>
                    )}
                    {solved && <Check className="w-4 h-4 text-emerald-500 shrink-0" />}
                  </div>
                );
              })}
            </div>

            {/* Meaning hint */}
            <div className="bg-blue-50/70 border border-blue-100 rounded-2xl px-4 py-3 text-sm text-slate-700">
              <span className="font-black text-indigo-600 mr-1.5">Nghĩa</span>
              {currentWord.meaning}
            </div>

            {/* Feedback */}
            {feedback && (
              <div
                className={`px-4 py-2.5 rounded-xl text-xs font-bold ${
                  feedback.isError
                    ? "bg-rose-50 text-rose-600 border border-rose-100"
                    : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                }`}
              >
                {feedback.text}
              </div>
            )}

            {/* Answer input */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <input
                ref={inputRef}
                type="text"
                autoFocus
                placeholder="Nhập tiếng còn thiếu…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/60 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-sm shadow-md shadow-indigo-100 hover:shadow-lg disabled:opacity-40 disabled:shadow-none transition-all flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" />
                Trả lời
              </button>
            </form>

            {/* Speed bonus note */}
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-600">
              <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              Trả lời càng nhanh, điểm thưởng tốc độ càng cao (tối đa +50/từ).
            </p>

            {/* Hint & skip */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleHint}
                disabled={hintsUsed >= MAX_HINTS}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 text-xs font-bold transition-all"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Gợi ý ({hintsUsed}/{MAX_HINTS})
              </button>
              {settings.allowSkip && (
                <button
                  onClick={handleSkip}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100 text-xs font-bold transition-all"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Bỏ qua
                </button>
              )}
            </div>
          </div>

          {/* Right: scoreboard */}
          <div className="lg:col-span-1 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-5 md:p-6">
            <h3 className="text-base font-black text-slate-800 mb-4">Bảng điểm</h3>
            <div className="space-y-1.5">
              {rankedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl ${
                    p.isYou ? "bg-indigo-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-5 text-sm font-black shrink-0 ${
                        idx === 0 ? "text-amber-500" : "text-slate-400"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm font-bold text-slate-700 truncate">{p.name}</span>
                  </div>
                  <span className="text-sm font-black text-slate-800 shrink-0">{p.score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============ FINISHED ============ */}
      <AnimatePresence>
        {phase === "finished" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 max-w-md w-full p-8 text-center space-y-6 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

              <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto text-amber-500 shadow-sm border border-amber-100 animate-bounce">
                <Award className="w-9 h-9 fill-amber-300" />
              </div>

              <div className="space-y-2">
                <h4 className="text-2xl font-black text-slate-800">Kết Thúc Trận Đấu!</h4>
                <p className="text-xs text-slate-400">Bạn đã hoàn thành {settings.rounds} vòng nối từ</p>
              </div>

              {/* Final scoreboard */}
              <div className="bg-slate-50 rounded-2xl p-4 space-y-2 text-left">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" /> Bảng xếp hạng cuối
                </div>
                {rankedPlayers.map((p, idx) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span className={`font-bold ${p.isYou ? "text-indigo-600" : "text-slate-600"}`}>
                      {idx + 1}. {p.name} {p.isYou && "(Bạn)"}
                    </span>
                    <span className="font-black text-slate-800">{p.score}</span>
                  </div>
                ))}
              </div>

              {/* Rewards */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white border border-slate-100 p-2 rounded-xl text-center">
                  <span className="text-lg">🪙</span>
                  <p className="text-xs font-black text-slate-800">+{finalReward?.gold} Vàng</p>
                </div>
                <div className="bg-white border border-slate-100 p-2 rounded-xl text-center">
                  <span className="text-lg">💎</span>
                  <p className="text-xs font-black text-slate-800">+{finalReward?.gems} Ngọc</p>
                </div>
                <div className="bg-white border border-slate-100 p-2 rounded-xl text-center">
                  <span className="text-lg">🌟</span>
                  <p className="text-xs font-black text-slate-800">+{finalReward?.xp} XP</p>
                </div>
              </div>

              <button
                onClick={handleLeave}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow transition-all"
              >
                Thoát ra sảnh
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
