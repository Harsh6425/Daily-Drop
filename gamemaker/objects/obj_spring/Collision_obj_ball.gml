/* =========================================
   obj_spring - Collision with obj_ball
   Applies a bounce force to the ball
   ========================================= */

// Calculate launch direction based on spring rotation
var launch_dir = image_angle + 90; // Up relative to spring orientation
var launch_x = lengthdir_x(spring_force, launch_dir);
var launch_y = lengthdir_y(spring_force, launch_dir);

// Apply impulse to ball
with (other) {
    phy_speed_x += launch_x;
    phy_speed_y += launch_y;
}

// Visual/audio feedback
// TODO: Add particle effect and sound
