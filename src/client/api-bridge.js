/**
 * Daily Drop - API Bridge
 * JavaScript bridge for GameMaker ↔ Devvit Server communication
 */

const DailyDropAPI = {
  // Current puzzle data
  puzzle: null,
  
  // User info
  user: {
    id: null,
    username: null,
    streak: 0,
  },
  
  /**
   * Initialize the API and fetch puzzle data
   */
  async init() {
    try {
      // Get puzzle configuration
      const puzzleRes = await fetch('/api/puzzle');
      this.puzzle = await puzzleRes.json();
      
      // Get user stats
      try {
        const statsRes = await fetch('/api/user-stats');
        const stats = await statsRes.json();
        this.user.streak = stats.currentStreak;
      } catch (e) {
        console.log('User not authenticated or stats unavailable');
      }
      
      // Update UI
      this.updateUI();
      
      return this.puzzle;
    } catch (error) {
      console.error('Failed to initialize:', error);
      throw error;
    }
  },
  
  /**
   * Update UI elements with current data
   */
  updateUI() {
    // Update date display
    const dateEl = document.getElementById('puzzle-date');
    if (dateEl && this.puzzle) {
      const date = new Date(this.puzzle.date);
      dateEl.textContent = date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
    
    // Update streak badge
    const streakEl = document.getElementById('streak-badge');
    if (streakEl) {
      streakEl.textContent = `🔥 ${this.user.streak}`;
    }
    
    // Update tool counts
    if (this.puzzle) {
      document.getElementById('ramp-count').textContent = this.puzzle.availableTools.ramps;
      document.getElementById('spring-count').textContent = this.puzzle.availableTools.springs;
      document.getElementById('fan-count').textContent = this.puzzle.availableTools.fans;
    }
  },
  
  /**
   * Submit a completed solution
   * Called from GameMaker when player wins
   */
  async submitSolution(replayString, completionTimeMs) {
    try {
      const response = await fetch('/api/submit-solution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          replayString,
          completionTimeMs,
          date: this.puzzle?.date || new Date().toISOString().split('T')[0]
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        this.user.streak = result.currentStreak;
        this.showVictoryModal(completionTimeMs, result.rank, result.currentStreak, replayString);
      }
      
      return result;
    } catch (error) {
      console.error('Failed to submit solution:', error);
      throw error;
    }
  },
  
  /**
   * Get the leaderboard
   */
  async getLeaderboard(date = null) {
    try {
      const url = date ? `/api/leaderboard?date=${date}` : '/api/leaderboard';
      const response = await fetch(url);
      return await response.json();
    } catch (error) {
      console.error('Failed to get leaderboard:', error);
      throw error;
    }
  },
  
  /**
   * Show victory modal with results
   */
  showVictoryModal(timeMs, rank, streak, replayCode) {
    const modal = document.getElementById('victory-modal');
    
    // Format time
    const minutes = Math.floor(timeMs / 60000);
    const seconds = Math.floor((timeMs % 60000) / 1000);
    const ms = timeMs % 1000;
    document.getElementById('victory-time').textContent = 
      `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0').slice(0, 2)}`;
    
    // Set rank
    document.getElementById('victory-rank').textContent = `#${rank}`;
    
    // Set streak
    document.getElementById('victory-streak').textContent = `🔥 ${streak}`;
    
    // Set replay code
    document.getElementById('replay-code-input').value = replayCode;
    
    // Show modal
    modal.style.display = 'flex';
  },
  
  /**
   * Copy replay code to clipboard
   */
  async copyReplayCode() {
    const input = document.getElementById('replay-code-input');
    try {
      await navigator.clipboard.writeText(input.value);
      const btn = document.getElementById('btn-copy-code');
      btn.textContent = '✓ Copied!';
      setTimeout(() => { btn.textContent = '📋 Copy'; }, 2000);
    } catch (e) {
      input.select();
      document.execCommand('copy');
    }
  },
  
  /**
   * Share solution to Reddit comments
   */
  shareToComments(replayCode, timeMs) {
    // Format the comment message
    const minutes = Math.floor(timeMs / 60000);
    const seconds = Math.floor((timeMs % 60000) / 1000);
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    const comment = `Solved in ${timeStr}! 🎉\n\nReplay code: \`${replayCode}\``;
    
    // Use Devvit's comment API (will be implemented via postMessage to parent)
    if (window.parent !== window) {
      window.parent.postMessage({
        type: 'SHARE_TO_COMMENTS',
        payload: { comment }
      }, '*');
    }
  },

  /**
   * Encode object placements to replay string
   * Format: TYPE:X:Y:ROT|TYPE:X:Y:ROT|...
   * Then Base64 encoded
   */
  encodeReplayString(placements) {
    const typeMap = { 'ramp': 'R', 'spring': 'S', 'fan': 'F' };
    const parts = placements.map(p => 
      `${typeMap[p.type]}:${Math.round(p.x)}:${Math.round(p.y)}:${p.rotation}`
    );
    return btoa(parts.join('|'));
  },

  /**
   * Decode replay string to object placements
   */
  decodeReplayString(replayString) {
    const typeMap = { 'R': 'ramp', 'S': 'spring', 'F': 'fan' };
    try {
      const decoded = atob(replayString);
      const parts = decoded.split('|');
      return parts.map(p => {
        const [type, x, y, rotation] = p.split(':');
        return {
          type: typeMap[type],
          x: parseInt(x, 10),
          y: parseInt(y, 10),
          rotation: parseInt(rotation, 10)
        };
      });
    } catch (e) {
      console.error('Invalid replay string:', e);
      return null;
    }
  }
};

// Expose to window for GameMaker access
window.DailyDropAPI = DailyDropAPI;

// Event listeners for UI buttons
document.addEventListener('DOMContentLoaded', () => {
  // Copy code button
  document.getElementById('btn-copy-code')?.addEventListener('click', () => {
    DailyDropAPI.copyReplayCode();
  });
  
  // Share button
  document.getElementById('btn-share')?.addEventListener('click', () => {
    const code = document.getElementById('replay-code-input').value;
    const timeText = document.getElementById('victory-time').textContent;
    // Parse time back to ms
    const [minSec, ms] = timeText.split('.');
    const [min, sec] = minSec.split(':');
    const timeMs = (parseInt(min) * 60 + parseInt(sec)) * 1000 + parseInt(ms) * 10;
    DailyDropAPI.shareToComments(code, timeMs);
  });
  
  // Close leaderboard
  document.getElementById('btn-close-leaderboard')?.addEventListener('click', () => {
    document.getElementById('leaderboard-modal').style.display = 'none';
  });
  
  // View leaderboard from victory modal
  document.getElementById('btn-view-leaderboard')?.addEventListener('click', async () => {
    document.getElementById('victory-modal').style.display = 'none';
    document.getElementById('leaderboard-modal').style.display = 'flex';
    
    const data = await DailyDropAPI.getLeaderboard();
    const list = document.getElementById('leaderboard-list');
    list.innerHTML = data.entries.map((entry, i) => `
      <div class="leaderboard-entry ${entry.rank === data.userRank ? 'highlight' : ''}">
        <span class="rank">#${entry.rank}</span>
        <span class="username">${entry.username}</span>
        <span class="time">${formatTime(entry.completionTimeMs)}</span>
      </div>
    `).join('') || '<p class="empty">No completions yet. Be the first!</p>';
  });
});

function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = ms % 1000;
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${millis.toString().padStart(3, '0').slice(0, 2)}`;
}
