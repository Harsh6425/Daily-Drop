/* =========================================
   obj_ball - Create Event
   Physics-enabled ball that the player must guide
   ========================================= */

// Physics properties (these work with GameMaker's Box2D integration)
// In the object editor, set:
// - Physics: Enabled
// - Sensor: false
// - Shape: Circle
// - Density: 1.0
// - Restitution: 0.5 (bounciness)
// - Friction: 0.3

// Start inactive until simulation begins
phy_active = false;

// Visual properties
image_blend = #6366f1; // Primary purple color
