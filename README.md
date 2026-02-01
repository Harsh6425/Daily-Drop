# 🎯 Daily Drop

A physics-based daily puzzle game for Reddit where players place ramps, bumpers, and fans to guide a ball to the goal.

**Built for the [Reddit Daily Games Hackathon](https://redditdailygames2026.devpost.com/)**

![Daily Drop Gameplay](./screenshots/gameplay.png)

## 🎮 How to Play

1. **Select a tool** from the palette (📐 Ramp, 🔴 Bumper, or 💨 Fan)
2. **Use 🔄 Rotate** to change ramp angle
3. **Tap/Click on the game area** to place the tool
4. **Press ▶ RUN** to start the physics simulation
5. **Guide the ball 🟣 to the goal 🎯** to complete the puzzle!

## ✨ Features

### 📅 Daily Puzzle Mode

- New procedurally-generated puzzle **every day at midnight**
- Same puzzle for **everyone worldwide** - fair competition!
- Puzzle number displayed (e.g., "Daily Puzzle #757")

### 🎮 Practice Mode

- **Unlimited levels** with progressive difficulty
- ⭐ Easy (Levels 1-3) → ⭐⭐ Medium (4-6) → ⭐⭐⭐ Hard (7-10) → 💀 Expert (11+)
- Fewer tools and more obstacles as you progress

### 🛠️ Tools

| Tool       | Icon | Effect                                   |
| ---------- | ---- | ---------------------------------------- |
| **Ramp**   | 📐   | Solid angled surface (5 rotation angles) |
| **Bumper** | 🔴   | Bounces ball in any direction            |
| **Fan**    | 💨   | Pushes ball upward with wind force       |

### Other Features

- 📱 **Mobile Optimized** - Touch-friendly controls
- ⏱️ **Timer** - Track your completion time
- 🎨 **Premium UI** - Glassmorphism design with animations
- ↺ **Reset anytime** - Start over without refreshing

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or just serve the client
npx serve src/client -p 3000
```

Then open http://localhost:3000

## 📦 Deploy to Reddit (Devvit)

```bash
# Login to Devvit
npx devvit login

# Upload to Reddit
npm run launch
```

## 🛠️ Tech Stack

- **Frontend**: HTML5 Canvas, Vanilla JavaScript, CSS
- **Physics**: Custom physics engine (gravity, collision detection)
- **Platform**: Devvit (Reddit Developer Platform)
- **Backend**: Devvit Redis for leaderboards
- **UI**: Glassmorphism with CSS animations

## 📁 Project Structure

```
daily-drop/
├── src/
│   ├── client/
│   │   └── index.html    # Complete game (single file)
│   ├── main.tsx          # Devvit entry point
│   └── server/           # API endpoints
├── devvit.json           # Reddit app config
└── package.json
```

## 🎥 Demo Video Tips

1. **Screen record** at 1920x1080 or mobile resolution
2. **Show both modes**: Daily Puzzle AND Practice Mode
3. **Demonstrate all tools**: Ramp rotation, Bumper, Fan
4. **Show the win animation** when ball reaches goal
5. **Keep it short**: 60-90 seconds max
6. **Add background music** (optional, royalty-free)

### Recommended Recording Tools:

- **Windows**: Xbox Game Bar (Win+G) or OBS Studio
- **Mac**: QuickTime Player or OBS Studio
- **Online**: Loom or RecordCast

## 📋 Hackathon Submission Checklist

- [x] Game mechanics working
- [x] Daily puzzle system
- [x] Practice mode with levels
- [x] Premium UI/UX
- [x] Mobile responsive
- [x] Devvit integration
- [ ] Demo video (record yourself!)
- [ ] Upload to Devpost

## 📄 License

MIT - Feel free to fork and modify!

---

Made with ❤️ for the Reddit Daily Games Hackathon 2026
