export type CategoryType = "all" | "word" | "puzzle" | "multiplayer" | "intellectual";

export interface Game {
  id: string;
  title: string;
  description: string;
  category: CategoryType;
  iconName: string;
  rating: number;
  activePlayers: number;
  difficulty: "Dễ" | "Trung bình" | "Khó";
  gradient: string;
  badge?: string;
  vietnameseTitle: string;
}

export interface Room {
  id: string;
  name: string;
  gameId: string;
  gameTitle: string;
  host: string;
  hostAvatar: string;
  playersCount: number;
  maxPlayers: number;
  status: "playing" | "waiting";
  isPrivate: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar: string;
  xp: number;
  winRate: string;
  badge: string;
  badgeColor: string;
}

export interface WordMatch {
  word: string;
  meaning: string;
  player: "player" | "ai" | "system";
  timestamp: string;
  isValid?: boolean;
}

export interface DailyQuest {
  id: string;
  title: string;
  reward: string;
  progress: number;
  target: number;
  completed: boolean;
}
