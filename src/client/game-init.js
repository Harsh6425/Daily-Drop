/**
 * Daily Drop - Game Initialization
 * Handles loading GameMaker HTML5 export and connecting to API
 */

(async function initGame() {
  const loadingScreen = document.getElementById('loading-screen');
  const gameUI = document.getElementById('game-ui');
  const canvas = document.getElementById('game-canvas');
  
  // Timer state
  let timerInterval = null;
  let startTime = null;
  let isRunning = false;
  
  // Game state
  let selectedTool = null;
  let placedObjects = [];
  let availableTools = { ramps: 0, springs: 0, fans: 0 };
  
  try {
    // Initialize API and get puzzle data
    const puzzle = await DailyDropAPI.init();
    availableTools = { ...puzzle.availableTools };
    
    // Hide loading, show game
    loadingScreen.style.display = 'none';
    gameUI.style.display = 'block';
    
    // Initialize GameMaker canvas (placeholder until GM export is added)
    initPlaceholderGame();
    
  } catch (error) {
    console.error('Failed to initialize game:', error);
    loadingScreen.querySelector('p').textContent = 'Failed to load puzzle. Please refresh.';
  }
  
  // =====================================
  // TOOL SELECTION
  // =====================================
  
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.tool;
      const countKey = tool + 's'; // ramp -> ramps
      
      if (availableTools[countKey] <= 0) {
        btn.classList.add('disabled');
        return;
      }
      
      // Toggle selection
      document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('selected'));
      
      if (selectedTool === tool) {
        selectedTool = null;
      } else {
        selectedTool = tool;
        btn.classList.add('selected');
      }
    });
  });
  
  // =====================================
  // RUN / RESET BUTTONS
  // =====================================
  
  document.getElementById('btn-run').addEventListener('click', () => {
    if (!isRunning) {
      startSimulation();
    } else {
      // If already running, clicking again does nothing (wait for completion or reset)
    }
  });
  
  document.getElementById('btn-reset').addEventListener('click', () => {
    resetSimulation();
  });
  
  function startSimulation() {
    isRunning = true;
    startTime = Date.now();
    
    document.getElementById('btn-run').textContent = '⏸ Running...';
    document.getElementById('btn-run').classList.add('disabled');
    
    // Start timer
    timerInterval = setInterval(updateTimer, 10);
    
    // Tell GameMaker to start physics simulation
    if (window.GameMaker) {
      window.GameMaker.startSimulation();
    } else {
      // Placeholder: simulate a win after 3 seconds
      setTimeout(() => {
        onPuzzleComplete();
      }, 3000);
    }
  }
  
  function resetSimulation() {
    isRunning = false;
    
    // Stop timer
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    
    // Reset timer display
    document.getElementById('timer').textContent = '0:00.00';
    
    // Reset button state
    document.getElementById('btn-run').textContent = '▶ Run';
    document.getElementById('btn-run').classList.remove('disabled');
    
    // Clear placed objects
    placedObjects = [];
    availableTools = { ...DailyDropAPI.puzzle.availableTools };
    updateToolCounts();
    
    // Tell GameMaker to reset
    if (window.GameMaker) {
      window.GameMaker.reset();
    } else {
      // Placeholder reset
      const ctx = canvas.getContext('2d');
      initPlaceholderGame();
    }
  }
  
  function updateTimer() {
    if (!startTime) return;
    
    const elapsed = Date.now() - startTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    const ms = Math.floor((elapsed % 1000) / 10);
    
    document.getElementById('timer').textContent = 
      `${minutes}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  }
  
  function updateToolCounts() {
    document.getElementById('ramp-count').textContent = availableTools.ramps;
    document.getElementById('spring-count').textContent = availableTools.springs;
    document.getElementById('fan-count').textContent = availableTools.fans;
    
    // Update disabled states
    document.querySelectorAll('.tool-btn').forEach(btn => {
      const tool = btn.dataset.tool;
      const countKey = tool + 's';
      btn.classList.toggle('disabled', availableTools[countKey] <= 0);
    });
  }
  
  // =====================================
  // PUZZLE COMPLETION
  // =====================================
  
  // This function is called by GameMaker when the ball reaches the goal
  window.onPuzzleComplete = async function() {
    isRunning = false;
    
    // Stop timer
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    
    const completionTime = Date.now() - startTime;
    
    // Generate replay string from placed objects
    const replayString = DailyDropAPI.encodeReplayString(placedObjects);
    
    // Submit solution
    try {
      await DailyDropAPI.submitSolution(replayString, completionTime);
    } catch (error) {
      console.error('Failed to submit solution:', error);
      // Still show victory modal even if submission fails
      DailyDropAPI.showVictoryModal(completionTime, '?', DailyDropAPI.user.streak, replayString);
    }
  };
  
  // =====================================
  // CANVAS INTERACTION (Placeholder)
  // =====================================
  
  function initPlaceholderGame() {
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    
    drawPlaceholder(ctx, rect.width, rect.height);
  }
  
  function drawPlaceholder(ctx, width, height) {
    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, width, height);
    
    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    // Ball start position
    ctx.fillStyle = '#6366f1';
    ctx.beginPath();
    ctx.arc(60, 60, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BALL', 60, 90);
    
    // Goal position
    ctx.fillStyle = '#10b981';
    ctx.fillRect(width - 80, height - 60, 60, 40);
    ctx.fillStyle = 'white';
    ctx.fillText('GOAL', width - 50, height - 70);
    
    // Instructions
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GameMaker HTML5 export will render here', width / 2, height / 2 - 20);
    ctx.fillText('Click to place tools, then press RUN', width / 2, height / 2 + 10);
    
    // Draw placed objects
    placedObjects.forEach(obj => {
      drawPlacedObject(ctx, obj);
    });
  }
  
  function drawPlacedObject(ctx, obj) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate(obj.rotation * Math.PI / 180);
    
    switch (obj.type) {
      case 'ramp':
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-30, 10);
        ctx.lineTo(30, 10);
        ctx.lineTo(30, -10);
        ctx.closePath();
        ctx.fill();
        break;
      case 'spring':
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'fan':
        ctx.fillStyle = '#8b5cf6';
        ctx.fillRect(-15, -20, 30, 40);
        // Draw wind direction
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -25);
        ctx.lineTo(0, -35);
        ctx.stroke();
        break;
    }
    
    ctx.restore();
  }
  
  // Handle canvas clicks (placeholder for placing objects)
  canvas.addEventListener('click', (e) => {
    if (isRunning || !selectedTool) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const toolKey = selectedTool + 's';
    if (availableTools[toolKey] <= 0) return;
    
    // Place object
    placedObjects.push({
      type: selectedTool,
      x: x,
      y: y,
      rotation: 0
    });
    
    // Decrease available count
    availableTools[toolKey]--;
    updateToolCounts();
    
    // Redraw
    const ctx = canvas.getContext('2d');
    drawPlaceholder(ctx, rect.width, rect.height);
    
    // Deselect if no more of this tool
    if (availableTools[toolKey] <= 0) {
      document.querySelector(`.tool-btn[data-tool="${selectedTool}"]`).classList.remove('selected');
      selectedTool = null;
    }
  });
  
  // Handle window resize
  window.addEventListener('resize', () => {
    initPlaceholderGame();
  });
  
})();
