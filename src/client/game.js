/**
 * Daily Drop - Complete Phaser.js Game
 * Physics puzzle game with Matter.js physics
 */

// ==========================================
// GAME CONFIGURATION
// ==========================================

const GAME_WIDTH = 400;
const GAME_HEIGHT = 500;

const COLORS = {
  ball: 0x6366f1,
  goal: 0x10b981,
  ramp: 0xf59e0b,
  spring: 0x3b82f6,
  fan: 0x8b5cf6,
  obstacle: 0x64748b,
  background: 0x1a1a2e,
  grid: 0x2a2a4e
};

// ==========================================
// GAME STATE
// ==========================================

const GameState = {
  selectedTool: 'ramp',
  placedObjects: [],
  availableTools: { ramp: 2, spring: 1, fan: 1 },
  isRunning: false,
  startTime: 0,
  timerInterval: null,
  dailySeed: 0,
  currentRotation: 0
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function getDailySeed() {
  const today = new Date().toISOString().split('T')[0];
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = ((hash << 5) - hash) + today.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = Math.floor((ms % 1000) / 10);
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${millis.toString().padStart(2, '0')}`;
}

// ==========================================
// MAIN GAME SCENE
// ==========================================

class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
    this.ball = null;
    this.ballSprite = null;
    this.goalSprite = null;
    this.obstacles = [];
    this.placedTools = [];
    this.levelData = null;
    this.ballFrozen = true;
  }

  create() {
    console.log('Game scene created!');
    
    // Generate level from daily seed
    GameState.dailySeed = getDailySeed();
    this.levelData = this.generateLevel(GameState.dailySeed);
    
    // Draw background grid
    this.drawGrid();
    
    // Create walls (boundaries)
    this.createWalls();
    
    // Create static obstacles
    this.createObstacles();
    
    // Create goal
    this.createGoal();
    
    // Create ball
    this.createBall();
    
    // Setup click handler for placing tools
    this.input.on('pointerdown', this.handleClick, this);
    
    // Update date display
    this.updateDateDisplay();
    
    // Setup collision detection
    this.matter.world.on('collisionstart', (event) => {
      event.pairs.forEach((pair) => {
        const labels = [pair.bodyA.label, pair.bodyB.label];
        
        // Ball hits goal
        if (labels.includes('ball') && labels.includes('goal')) {
          this.onGoalReached();
        }
        
        // Ball hits spring
        if (labels.includes('ball') && labels.includes('spring')) {
          const springBody = pair.bodyA.label === 'spring' ? pair.bodyA : pair.bodyB;
          this.applySpringForce(springBody);
        }
      });
    });
    
    console.log('Level generated with seed:', GameState.dailySeed);
  }

  generateLevel(seed) {
    let s = seed;
    const rand = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    
    // Generate obstacles
    const obstacles = [];
    const numObstacles = 2 + Math.floor(rand() * 3);
    
    for (let i = 0; i < numObstacles; i++) {
      obstacles.push({
        x: 100 + rand() * (GAME_WIDTH - 200),
        y: 150 + rand() * (GAME_HEIGHT - 300),
        width: 60 + rand() * 80,
        height: 12,
        angle: (rand() - 0.5) * 0.6
      });
    }
    
    // Ball start position (top-left area)  
    const ballX = 60;
    const ballY = 60;
    
    // Goal position (bottom-right area)
    const goalX = GAME_WIDTH - 70;
    const goalY = GAME_HEIGHT - 70;
    
    // Available tools based on seed
    GameState.availableTools = {
      ramp: 2,
      spring: 1,
      fan: 1
    };
    
    this.updateToolCounts();
    
    return { obstacles, ballX, ballY, goalX, goalY };
  }

  createWalls() {
    const wallThickness = 20;
    
    // Bottom wall
    this.matter.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT + wallThickness/2, GAME_WIDTH, wallThickness, {
      isStatic: true,
      label: 'wall'
    });
    
    // Left wall
    this.matter.add.rectangle(-wallThickness/2, GAME_HEIGHT / 2, wallThickness, GAME_HEIGHT, {
      isStatic: true,
      label: 'wall'
    });
    
    // Right wall  
    this.matter.add.rectangle(GAME_WIDTH + wallThickness/2, GAME_HEIGHT / 2, wallThickness, GAME_HEIGHT, {
      isStatic: true,
      label: 'wall'
    });
  }

  drawGrid() {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, COLORS.grid, 0.3);
    
    for (let x = 0; x <= GAME_WIDTH; x += 40) {
      graphics.moveTo(x, 0);
      graphics.lineTo(x, GAME_HEIGHT);
    }
    for (let y = 0; y <= GAME_HEIGHT; y += 40) {
      graphics.moveTo(0, y);
      graphics.lineTo(GAME_WIDTH, y);
    }
    graphics.strokePath();
  }

  createObstacles() {
    this.levelData.obstacles.forEach(obs => {
      // Physics body
      this.matter.add.rectangle(obs.x, obs.y, obs.width, obs.height, {
        isStatic: true,
        angle: obs.angle,
        label: 'obstacle',
        friction: 0.5
      });
      
      // Visual
      const graphics = this.add.graphics();
      graphics.fillStyle(COLORS.obstacle, 1);
      graphics.fillRect(-obs.width/2, -obs.height/2, obs.width, obs.height);
      graphics.x = obs.x;
      graphics.y = obs.y;
      graphics.rotation = obs.angle;
    });
  }

  createGoal() {
    const { goalX, goalY } = this.levelData;
    
    // Goal sensor (detects collision but doesn't block)
    this.matter.add.rectangle(goalX, goalY, 50, 50, {
      isStatic: true,
      isSensor: true,
      label: 'goal'
    });
    
    // Visual box
    const graphics = this.add.graphics();
    graphics.fillStyle(COLORS.goal, 1);
    graphics.fillRoundedRect(-25, -25, 50, 50, 8);
    graphics.x = goalX;
    graphics.y = goalY;
    
    // Goal text
    this.add.text(goalX, goalY, '🎯', { fontSize: '28px' }).setOrigin(0.5);
  }

  createBall() {
    const { ballX, ballY } = this.levelData;
    
    // Create physics ball - starts STATIC (frozen)
    this.ball = this.matter.add.circle(ballX, ballY, 18, {
      restitution: 0.5,
      friction: 0.3,
      frictionAir: 0.01,
      density: 0.001,
      label: 'ball',
      isStatic: true  // Frozen until player presses RUN
    });
    
    // Visual
    this.ballSprite = this.add.graphics();
    this.ballSprite.fillStyle(COLORS.ball, 1);
    this.ballSprite.fillCircle(0, 0, 18);
    this.ballSprite.x = ballX;
    this.ballSprite.y = ballY;
    
    // Ball emoji on top
    this.ballEmoji = this.add.text(ballX, ballY, '⚽', { fontSize: '22px' }).setOrigin(0.5);
    
    this.ballFrozen = true;
    console.log('Ball created at', ballX, ballY, '- frozen:', this.ballFrozen);
  }

  handleClick(pointer) {
    if (GameState.isRunning) return;
    
    const tool = GameState.selectedTool;
    if (!tool || GameState.availableTools[tool] <= 0) return;
    
    const x = pointer.x;
    const y = pointer.y;
    
    // Don't place too close to edges
    if (x < 40 || x > GAME_WIDTH - 40 || y < 40 || y > GAME_HEIGHT - 40) return;
    
    console.log('Placing', tool, 'at', x, y);
    
    // Create the tool
    this.placeTool(tool, x, y, GameState.currentRotation);
    
    // Decrease count
    GameState.availableTools[tool]--;
    this.updateToolCounts();
    
    // Record placement
    GameState.placedObjects.push({ type: tool, x, y, rotation: GameState.currentRotation });
  }

  placeTool(type, x, y, rotation) {
    const angle = Phaser.Math.DegToRad(rotation);
    
    switch (type) {
      case 'ramp':
        // Simple rectangle ramp
        this.matter.add.rectangle(x, y, 80, 12, {
          isStatic: true,
          angle: angle - 0.3, // Slight tilt
          label: 'ramp',
          friction: 0.1
        });
        
        const rampGfx = this.add.graphics();
        rampGfx.fillStyle(COLORS.ramp, 1);
        rampGfx.fillRect(-40, -6, 80, 12);
        rampGfx.x = x;
        rampGfx.y = y;
        rampGfx.rotation = angle - 0.3;
        this.placedTools.push({ graphics: rampGfx, type });
        break;
        
      case 'spring':
        const springBody = this.matter.add.circle(x, y, 20, {
          isStatic: true,
          label: 'spring',
          isSensor: true
        });
        springBody.springAngle = angle;
        
        const springGfx = this.add.graphics();
        springGfx.fillStyle(COLORS.spring, 1);
        springGfx.fillCircle(0, 0, 20);
        springGfx.x = x;
        springGfx.y = y;
        
        // Direction arrow
        const arrow = this.add.text(x, y - 5, '⬆️', { fontSize: '16px' }).setOrigin(0.5);
        arrow.rotation = angle;
        
        this.placedTools.push({ body: springBody, graphics: springGfx, arrow, type });
        break;
        
      case 'fan':
        const fanBody = this.matter.add.rectangle(x, y, 30, 60, {
          isStatic: true,
          isSensor: true,
          label: 'fan',
          angle: angle
        });
        fanBody.fanAngle = angle;
        
        const fanGfx = this.add.graphics();
        fanGfx.fillStyle(COLORS.fan, 0.5);
        fanGfx.fillRect(-15, -30, 30, 60);
        fanGfx.lineStyle(2, COLORS.fan, 1);
        fanGfx.strokeRect(-15, -30, 30, 60);
        fanGfx.x = x;
        fanGfx.y = y;
        fanGfx.rotation = angle;
        
        const fanIcon = this.add.text(x, y, '💨', { fontSize: '20px' }).setOrigin(0.5);
        fanIcon.rotation = angle;
        
        this.placedTools.push({ body: fanBody, graphics: fanGfx, icon: fanIcon, type });
        break;
    }
  }

  applySpringForce(springBody) {
    if (!GameState.isRunning || this.ballFrozen) return;
    
    const angle = springBody.springAngle || -Math.PI/2;
    const force = 0.015;
    const fx = Math.sin(angle) * force;
    const fy = -Math.cos(angle) * force;
    
    // Apply impulse to ball
    this.matter.body.applyForce(this.ball, this.ball.position, { x: fx, y: fy });
    console.log('Spring bounce! Force:', fx, fy);
  }

  update() {
    // Update ball graphics to follow physics body
    if (this.ball && this.ballSprite) {
      this.ballSprite.x = this.ball.position.x;
      this.ballSprite.y = this.ball.position.y;
      this.ballEmoji.x = this.ball.position.x;
      this.ballEmoji.y = this.ball.position.y;
    }
    
    // Apply fan forces when running
    if (GameState.isRunning && !this.ballFrozen) {
      this.placedTools.forEach(tool => {
        if (tool.type === 'fan' && tool.body) {
          const dist = Phaser.Math.Distance.Between(
            this.ball.position.x, this.ball.position.y,
            tool.body.position.x, tool.body.position.y
          );
          
          if (dist < 100) {
            const angle = tool.body.fanAngle || 0;
            const strength = (1 - dist / 100) * 0.0003;
            const fx = Math.sin(angle) * strength;
            const fy = -Math.cos(angle) * strength;
            this.matter.body.applyForce(this.ball, this.ball.position, { x: fx, y: fy });
          }
        }
      });
      
      // Reset if ball falls off screen
      if (this.ball.position.y > GAME_HEIGHT + 100 || 
          this.ball.position.x < -50 || 
          this.ball.position.x > GAME_WIDTH + 50) {
        console.log('Ball out of bounds - resetting');
        this.resetBall();
      }
    }
  }

  startSimulation() {
    if (GameState.isRunning) return;
    
    console.log('Starting simulation!');
    GameState.isRunning = true;
    GameState.startTime = Date.now();
    this.ballFrozen = false;
    
    // UNFREEZE THE BALL - this is the key!
    Phaser.Physics.Matter.Matter.Body.setStatic(this.ball, false);
    
    console.log('Ball unfrozen, physics active');
    
    // Start timer
    GameState.timerInterval = setInterval(() => {
      const elapsed = Date.now() - GameState.startTime;
      document.getElementById('timer').textContent = formatTime(elapsed);
    }, 10);
    
    // Update button
    document.getElementById('btn-run').textContent = '⏸ Running...';
    document.getElementById('btn-run').disabled = true;
  }

  resetBall() {
    console.log('Resetting ball');
    GameState.isRunning = false;
    this.ballFrozen = true;
    
    if (GameState.timerInterval) {
      clearInterval(GameState.timerInterval);
    }
    
    // Freeze and reset ball position
    Phaser.Physics.Matter.Matter.Body.setStatic(this.ball, true);
    Phaser.Physics.Matter.Matter.Body.setPosition(this.ball, {
      x: this.levelData.ballX,
      y: this.levelData.ballY
    });
    Phaser.Physics.Matter.Matter.Body.setVelocity(this.ball, { x: 0, y: 0 });
    Phaser.Physics.Matter.Matter.Body.setAngularVelocity(this.ball, 0);
    
    document.getElementById('timer').textContent = '0:00.00';
    document.getElementById('btn-run').textContent = '▶ Run';
    document.getElementById('btn-run').disabled = false;
  }

  fullReset() {
    console.log('Full reset');
    this.resetBall();
    
    // Remove placed tools
    this.placedTools.forEach(tool => {
      if (tool.body) this.matter.world.remove(tool.body);
      if (tool.graphics) tool.graphics.destroy();
      if (tool.arrow) tool.arrow.destroy();
      if (tool.icon) tool.icon.destroy();
    });
    this.placedTools = [];
    GameState.placedObjects = [];
    
    // Restore tool counts
    GameState.availableTools = { ramp: 2, spring: 1, fan: 1 };
    this.updateToolCounts();
  }

  onGoalReached() {
    if (!GameState.isRunning) return;
    
    console.log('🎉 Goal reached!');
    GameState.isRunning = false;
    this.ballFrozen = true;
    const completionTime = Date.now() - GameState.startTime;
    
    if (GameState.timerInterval) {
      clearInterval(GameState.timerInterval);
    }
    
    // Freeze ball
    Phaser.Physics.Matter.Matter.Body.setStatic(this.ball, true);
    
    // Generate replay code
    const replayCode = this.generateReplayCode();
    
    // Show victory modal
    document.getElementById('victory-time').textContent = formatTime(completionTime);
    document.getElementById('victory-rank').textContent = '#1';
    document.getElementById('victory-streak').textContent = '🔥 1';
    document.getElementById('replay-code-input').value = replayCode;
    document.getElementById('victory-modal').style.display = 'flex';
  }

  generateReplayCode() {
    const parts = GameState.placedObjects.map(obj => {
      const t = obj.type[0].toUpperCase();
      return `${t}:${Math.round(obj.x)}:${Math.round(obj.y)}:${obj.rotation}`;
    });
    return btoa(parts.join('|'));
  }

  updateToolCounts() {
    document.getElementById('ramp-count').textContent = GameState.availableTools.ramp;
    document.getElementById('spring-count').textContent = GameState.availableTools.spring;
    document.getElementById('fan-count').textContent = GameState.availableTools.fan;
    
    document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
      const tool = btn.dataset.tool;
      if (GameState.availableTools[tool] <= 0) {
        btn.classList.add('disabled');
      } else {
        btn.classList.remove('disabled');
      }
    });
  }

  updateDateDisplay() {
    const date = new Date();
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    document.getElementById('puzzle-date').textContent = date.toLocaleDateString('en-US', options);
  }
}

// ==========================================
// GAME INITIALIZATION
// ==========================================

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'phaser-game',
  backgroundColor: COLORS.background,
  physics: {
    default: 'matter',
    matter: {
      gravity: { y: 0.8 },  // Strong gravity
      debug: false
    }
  },
  scene: [GameScene]
};

console.log('Initializing Phaser game...');
const game = new Phaser.Game(config);

// ==========================================
// UI EVENT HANDLERS
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, setting up UI handlers');
  
  // Tool selection
  document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('disabled')) return;
      
      document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      GameState.selectedTool = btn.dataset.tool;
      console.log('Selected tool:', GameState.selectedTool);
    });
  });
  
  // Rotate button
  document.querySelector('.rotate-btn')?.addEventListener('click', () => {
    GameState.currentRotation = (GameState.currentRotation + 45) % 360;
    const btn = document.querySelector('.rotate-btn');
    btn.style.transform = `rotate(${GameState.currentRotation}deg)`;
    console.log('Rotation:', GameState.currentRotation);
  });
  
  // Run button
  document.getElementById('btn-run').addEventListener('click', () => {
    console.log('Run button clicked');
    const scene = game.scene.getScene('GameScene');
    if (scene) {
      scene.startSimulation();
    }
  });
  
  // Reset button
  document.getElementById('btn-reset').addEventListener('click', () => {
    console.log('Reset button clicked');
    const scene = game.scene.getScene('GameScene');
    if (scene) {
      scene.fullReset();
    }
  });
  
  // Copy replay code
  document.getElementById('btn-copy-code')?.addEventListener('click', async () => {
    const input = document.getElementById('replay-code-input');
    try {
      await navigator.clipboard.writeText(input.value);
      document.getElementById('btn-copy-code').textContent = '✓';
      setTimeout(() => {
        document.getElementById('btn-copy-code').textContent = '📋';
      }, 2000);
    } catch (e) {
      input.select();
      document.execCommand('copy');
    }
  });
  
  // Play again
  document.getElementById('btn-play-again')?.addEventListener('click', () => {
    document.getElementById('victory-modal').style.display = 'none';
    const scene = game.scene.getScene('GameScene');
    if (scene) {
      scene.fullReset();
    }
  });
});
