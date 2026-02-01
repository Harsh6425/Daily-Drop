# 🎮 GameMaker Setup Guide - Super Easy Version!

Follow these steps one at a time. Take your time! 🐢

---

## Step 1: Open GameMaker 🚀

1. Click the **GameMaker** icon on your computer
2. Wait for it to open

---

## Step 2: Create a New Project 📁

1. Click **File** (top left)
2. Click **New Project**
3. Choose **GameMaker Language (GML)**
4. Type the name: `DailyDrop`
5. Click **Create**

✅ You now have an empty project!

---

## Step 3: Turn On Physics 🌍

We need gravity to make the ball fall!

1. On the right side, find **Assets** panel
2. Double-click **Rooms** → **room0**
3. Look at the left panel, find **Room Settings**
4. Check the box ☑️ **Enable Physics**
5. Set these numbers:
   - Pixels to Meters: `0.1`
   - Gravity X: `0`
   - Gravity Y: `10`

✅ Physics is on!

---

## Step 4: Create the Ball Object ⚽

### 4a. Make the ball picture (sprite)

1. Right-click **Sprites** → **Create Sprite**
2. Name it: `spr_ball`
3. Click **Edit Image**
4. Draw a circle (about 30x30 pixels)
5. Fill it with purple color `#6366f1`
6. Close the editor

### 4b. Make the ball object

1. Right-click **Objects** → **Create Object**
2. Name it: `obj_ball`
3. Set **Sprite**: choose `spr_ball`
4. Check ☑️ **Uses Physics**
5. Click **Modify Collision Shape**
6. Choose **Circle**
7. Set these physics values:
   - Density: `1`
   - Restitution: `0.5`
   - Friction: `0.3`

### 4c. Add the code

1. Click **Add Event** → **Create**
2. Paste this code:

```gml
// Ball starts frozen until player presses RUN
phy_active = false;
image_blend = #6366f1;
```

✅ Ball is done!

---

## Step 5: Create the Goal Object 🏁

### 5a. Make the goal picture

1. Right-click **Sprites** → **Create Sprite**
2. Name it: `spr_goal`
3. Draw a green rectangle (60x40 pixels)
4. Color: `#10b981`

### 5b. Make the goal object

1. Right-click **Objects** → **Create Object**
2. Name it: `obj_goal`
3. Set **Sprite**: `spr_goal`
4. Check ☑️ **Uses Physics**
5. Check ☑️ **Sensor** (IMPORTANT - ball passes through!)

### 5c. Add collision code

1. Click **Add Event** → **Collision** → **obj_ball**
2. Paste this code:

```gml
// Player wins!
with (obj_game_controller) {
    on_goal_reached();
}
```

✅ Goal is done!

---

## Step 6: Create the Ramp Object 📐

### 6a. Make ramp picture

1. Create sprite: `spr_ramp`
2. Draw a triangle/wedge shape (60x30 pixels)
3. Color: `#f59e0b` (orange)

### 6b. Make ramp object

1. Create object: `obj_ramp`
2. Set sprite: `spr_ramp`
3. Check ☑️ **Uses Physics**
4. Check ☑️ **Kinematic** (doesn't move)
5. Shape: **Polygon** (triangle)

### 6c. Add code

1. **Add Event** → **Create**
2. Paste:

```gml
is_placed = true;
is_replay = false;
image_blend = #f59e0b;
```

✅ Ramp is done!

---

## Step 7: Create the Spring Object 🔵

### 7a. Make spring picture

1. Create sprite: `spr_spring`
2. Draw a blue circle (24x24 pixels)
3. Color: `#3b82f6`

### 7b. Make spring object

1. Create object: `obj_spring`
2. Set sprite: `spr_spring`
3. Check ☑️ **Uses Physics**
4. Check ☑️ **Kinematic**
5. Restitution: `2` (super bouncy!)

### 7c. Add Create code

```gml
is_placed = true;
is_replay = false;
spring_force = 15;
image_blend = #3b82f6;
```

### 7d. Add Collision code

1. **Add Event** → **Collision** → **obj_ball**
2. Paste:

```gml
// Bounce the ball!
var launch_dir = image_angle + 90;
with (other) {
    phy_speed_x += lengthdir_x(15, launch_dir);
    phy_speed_y += lengthdir_y(15, launch_dir);
}
```

✅ Spring is done!

---

## Step 8: Create the Fan Object 💨

### 8a. Make fan picture

1. Create sprite: `spr_fan`
2. Draw a purple rectangle with arrow (30x40 pixels)
3. Color: `#8b5cf6`

### 8b. Make fan object

1. Create object: `obj_fan`
2. Set sprite: `spr_fan`
3. Check ☑️ **Uses Physics**
4. Check ☑️ **Kinematic**
5. Check ☑️ **Sensor**

### 8c. Add Create code

```gml
is_placed = true;
fan_force = 8;
fan_range = 150;
image_blend = #8b5cf6;
```

### 8d. Add Step code (runs every frame)

1. **Add Event** → **Step** → **Step**
2. Paste:

```gml
// Push the ball with wind
if (!obj_game_controller.physics_running) exit;

with (obj_ball) {
    var dist = point_distance(x, y, other.x, other.y);
    if (dist < other.fan_range) {
        var force = other.fan_force * (1 - dist/other.fan_range);
        var dir = other.image_angle + 90;
        phy_speed_x += lengthdir_x(force, dir) * 0.1;
        phy_speed_y += lengthdir_y(force, dir) * 0.1;
    }
}
```

✅ Fan is done!

---

## Step 9: Create the Game Controller 🎛️

This controls everything!

### 9a. Make controller object

1. Create object: `obj_game_controller`
2. NO sprite needed
3. Check ☑️ **Persistent**

### 9b. Add scripts first

1. Right-click **Scripts** → **Create Script**
2. Call it: `scr_game_scripts`
3. Paste the contents from:
   - `gamemaker/scripts/scr_level_generator.gml`
   - `gamemaker/scripts/scr_replay_system.gml`
   - `gamemaker/scripts/scr_api_bridge.gml`

### 9c. Add Controller Create code

1. **Add Event** → **Create**
2. Paste contents from: `gamemaker/objects/obj_game_controller/Create_0.gml`

✅ Controller is done!

---

## Step 10: Set Up Your Room 🏠

1. Open **room0**
2. Create these layers (right-click → Create Layer):
   - `Instances` (for objects)
   - `Background`
3. Drag **obj_game_controller** onto the room

✅ Room is ready!

---

## Step 11: Export to HTML5 📦

Almost done!

1. Click **File** → **Game Options** → **HTML5**
2. Set these:
   - Display Name: `Daily Drop`
   - WebGL: `Required`
3. Click **Run** → **Create Executable** → **HTML5**
4. Save to: `e:\5\daily-drop\src\client\game\`

✅ **YOU DID IT!** 🎉

---

## Need Help? 🆘

If something doesn't work:

1. Check for red error messages at the bottom
2. Make sure all objects have the right names
3. Double-check physics is enabled

Come back and tell me when you've exported the game!
