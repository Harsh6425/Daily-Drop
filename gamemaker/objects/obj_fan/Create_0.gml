/* =========================================
   obj_fan - Create Event
   Continuous wind force that pushes the ball
   ========================================= */

// Physics properties:
// - Physics: Enabled
// - Kinematic: true
// - Sensor: true (ball passes through but is affected)

// Placed by player
is_placed = true;
is_replay = false;

// Fan force settings
fan_force = 8;
fan_range = 150; // Pixels of effect range

// Visual
image_blend = #8b5cf6; // Purple color
