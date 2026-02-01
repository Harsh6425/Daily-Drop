/**
 * Daily Drop - Express Server
 * Handles API endpoints for the game
 */

import express, { Request, Response, NextFunction } from 'express';
import { 
  SubmitSolutionRequest, 
  SubmitSolutionResponse, 
  GetLeaderboardResponse,
  LeaderboardEntry,
  UserStats,
  DailyPuzzle
} from '../shared/types.js';

const app = express();
app.use(express.json());

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generate a deterministic seed from a date string
 */
function getDailySeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Get today's date in YYYY-MM-DD format (UTC)
 */
function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Validate replay string format
 */
function isValidReplayString(replayString: string): boolean {
  // Basic validation - should be base64 encoded
  try {
    const decoded = Buffer.from(replayString, 'base64').toString('utf-8');
    // Check format: TYPE:X:Y:ROT|TYPE:X:Y:ROT|...
    const parts = decoded.split('|');
    for (const part of parts) {
      const [type, x, y, rot] = part.split(':');
      if (!['R', 'S', 'F'].includes(type)) return false;
      if (isNaN(Number(x)) || isNaN(Number(y)) || isNaN(Number(rot))) return false;
    }
    return true;
  } catch {
    return false;
  }
}

// ============================================
// REDIS KEYS
// ============================================

const REDIS_KEYS = {
  leaderboard: (date: string) => `daily:${date}:leaderboard`,
  solutions: (date: string) => `daily:${date}:solutions`,
  userStats: (userId: string) => `user:${userId}:stats`,
  userSolution: (date: string, userId: string) => `daily:${date}:user:${userId}`,
};

// ============================================
// API ENDPOINTS
// ============================================

/**
 * GET /api/puzzle
 * Get today's puzzle configuration
 */
app.get('/api/puzzle', async (req: Request, res: Response) => {
  try {
    const date = getTodayString();
    const seed = getDailySeed(date);
    
    // Determine available tools based on seed
    const rng = mulberry32(seed);
    const puzzle: DailyPuzzle = {
      date,
      seed,
      availableTools: {
        ramps: 1 + Math.floor(rng() * 3),   // 1-3 ramps
        springs: 1 + Math.floor(rng() * 2), // 1-2 springs
        fans: Math.floor(rng() * 2),        // 0-1 fans
      }
    };
    
    res.json(puzzle);
  } catch (error) {
    console.error('Error getting puzzle:', error);
    res.status(500).json({ error: 'Failed to get puzzle' });
  }
});

/**
 * POST /api/submit-solution
 * Submit a completed solution
 */
app.post('/api/submit-solution', async (req: Request, res: Response) => {
  try {
    const { replayString, completionTimeMs, date } = req.body as SubmitSolutionRequest;
    
    // Validation
    if (!replayString || !completionTimeMs || !date) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }
    
    if (!isValidReplayString(replayString)) {
      res.status(400).json({ error: 'Invalid replay string format' });
      return;
    }
    
    // Get user info from Devvit context (injected by middleware)
    const userId = (req as any).devvit?.userId || 'anonymous';
    const username = (req as any).devvit?.username || 'Anonymous';
    
    // TODO: Integrate with Devvit Redis
    // For now, return mock response
    const response: SubmitSolutionResponse = {
      success: true,
      rank: 1,
      totalPlayers: 1,
      isNewBestTime: true,
      streakUpdated: true,
      currentStreak: 1,
    };
    
    res.json(response);
  } catch (error) {
    console.error('Error submitting solution:', error);
    res.status(500).json({ error: 'Failed to submit solution' });
  }
});

/**
 * GET /api/leaderboard
 * Get today's leaderboard
 */
app.get('/api/leaderboard', async (req: Request, res: Response) => {
  try {
    const date = req.query.date as string || getTodayString();
    const userId = (req as any).devvit?.userId;
    
    // TODO: Integrate with Devvit Redis
    // For now, return mock response
    const response: GetLeaderboardResponse = {
      date,
      entries: [],
      totalPlayers: 0,
      userRank: null,
    };
    
    res.json(response);
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
});

/**
 * GET /api/user-stats
 * Get current user's statistics
 */
app.get('/api/user-stats', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).devvit?.userId;
    
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    
    // TODO: Integrate with Devvit Redis
    const stats: UserStats = {
      currentStreak: 0,
      longestStreak: 0,
      totalCompleted: 0,
      bestTimeMs: null,
      lastCompletedDate: null,
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Error getting user stats:', error);
    res.status(500).json({ error: 'Failed to get user stats' });
  }
});

/**
 * GET /api/replay/:date/:rank
 * Get a specific replay to watch
 */
app.get('/api/replay/:date/:rank', async (req: Request, res: Response) => {
  try {
    const { date, rank } = req.params;
    
    // TODO: Integrate with Devvit Redis
    res.status(404).json({ error: 'Replay not found' });
  } catch (error) {
    console.error('Error getting replay:', error);
    res.status(500).json({ error: 'Failed to get replay' });
  }
});

// ============================================
// HELPER: Seeded Random Number Generator
// ============================================

/**
 * Mulberry32 - Fast, high-quality 32-bit PRNG
 * Used for deterministic level generation
 */
function mulberry32(seed: number): () => number {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export default app;
