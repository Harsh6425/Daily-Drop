/**
 * Shared types for Daily Drop game
 */

/** Object types that can be placed in the game */
export type PlaceableType = 'ramp' | 'spring' | 'fan';

/** A single placed object in the puzzle */
export interface PlacedObject {
  type: PlaceableType;
  x: number;
  y: number;
  rotation: number; // degrees: 0, 90, 180, 270
}

/** Solution submitted by a player */
export interface Solution {
  userId: string;
  username: string;
  replayString: string;
  completionTimeMs: number;
  date: string; // YYYY-MM-DD format
  timestamp: number;
}

/** Leaderboard entry for display */
export interface LeaderboardEntry {
  username: string;
  completionTimeMs: number;
  rank: number;
}

/** User statistics */
export interface UserStats {
  currentStreak: number;
  longestStreak: number;
  totalCompleted: number;
  bestTimeMs: number | null;
  lastCompletedDate: string | null;
}

/** Daily puzzle configuration */
export interface DailyPuzzle {
  date: string;
  seed: number;
  availableTools: {
    ramps: number;
    springs: number;
    fans: number;
  };
}

/** API response types */
export interface SubmitSolutionRequest {
  replayString: string;
  completionTimeMs: number;
  date: string;
}

export interface SubmitSolutionResponse {
  success: boolean;
  rank: number;
  totalPlayers: number;
  isNewBestTime: boolean;
  streakUpdated: boolean;
  currentStreak: number;
}

export interface GetLeaderboardResponse {
  date: string;
  entries: LeaderboardEntry[];
  totalPlayers: number;
  userRank: number | null;
}
