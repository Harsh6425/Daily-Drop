/* =========================================
   obj_fan - Step Event
   Applies continuous wind force to nearby ball
   ========================================= */

// Only apply force when simulation is running
if (!obj_game_controller.physics_running) exit;

// Check if ball is in range
with (obj_ball) {
    var dist = point_distance(x, y, other.x, other.y);
    
    if (dist < other.fan_range) {
        // Calculate force based on distance (stronger when closer)
        var force_multiplier = 1 - (dist / other.fan_range);
        var actual_force = other.fan_force * force_multiplier;
        
        // Apply force in fan's facing direction
        var force_dir = other.image_angle + 90; // "Up" relative to fan
        phy_speed_x += lengthdir_x(actual_force, force_dir) * 0.1;
        phy_speed_y += lengthdir_y(actual_force, force_dir) * 0.1;
    }
}
