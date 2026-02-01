/* =========================================
   obj_goal - Collision with obj_ball
   Triggered when the ball reaches the goal
   ========================================= */

// Notify the game controller
with (obj_game_controller) {
    on_goal_reached();
}
