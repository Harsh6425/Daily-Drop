/* =========================================
   obj_game_controller - Create Event
   Main game state controller
   ========================================= */

// Game states
enum GAME_STATE {
    LOADING,
    PLACING,
    RUNNING,
    COMPLETE,
    FAILED
}

// Initialize state
state = GAME_STATE.LOADING;
level_data = undefined;
daily_seed = 0;

// Timer
timer_start = 0;
timer_elapsed = 0;

// Tool counts
ramps_available = 0;
springs_available = 0;
fans_available = 0;

// Currently selected tool
selected_tool = noone;

// Physics state
physics_running = false;

// =========================================
// INITIALIZATION
// =========================================

/// @description Initialize the game
function init_game() {
    // Get the daily seed
    daily_seed = scr_api_get_seed();
    
    // Generate level from seed
    level_data = scr_generate_level(daily_seed);
    
    // Set up available tools
    var tools = scr_api_get_available_tools();
    ramps_available = tools.ramps;
    springs_available = tools.springs;
    fans_available = tools.fans;
    
    // Create ball at start position
    instance_create_layer(level_data.ball_x, level_data.ball_y, "Instances", obj_ball);
    
    // Create goal
    instance_create_layer(level_data.goal_x, level_data.goal_y, "Instances", obj_goal);
    
    // Create obstacles
    for (var i = 0; i < array_length(level_data.obstacles); i++) {
        var obs = level_data.obstacles[i];
        var inst = instance_create_layer(obs.x, obs.y, "Instances", obj_obstacle);
        inst.image_xscale = obs.width / sprite_get_width(inst.sprite_index);
        inst.image_yscale = obs.height / sprite_get_height(inst.sprite_index);
        inst.image_angle = obs.rotation;
    }
    
    // Ready to play
    state = GAME_STATE.PLACING;
    
    show_debug_message("Game initialized with seed: " + string(daily_seed));
}

/// @description Start the physics simulation
function start_simulation() {
    if (state != GAME_STATE.PLACING) return;
    
    state = GAME_STATE.RUNNING;
    physics_running = true;
    timer_start = current_time;
    
    // Enable physics on the ball
    with (obj_ball) {
        phy_active = true;
    }
    
    show_debug_message("Simulation started");
}

/// @description Reset to placement mode
function reset_simulation() {
    physics_running = false;
    timer_elapsed = 0;
    
    // Destroy placed tools
    instance_destroy(obj_ramp);
    instance_destroy(obj_spring);
    instance_destroy(obj_fan);
    
    // Reset ball position
    with (obj_ball) {
        x = other.level_data.ball_x;
        y = other.level_data.ball_y;
        phy_speed_x = 0;
        phy_speed_y = 0;
        phy_active = false;
    }
    
    // Restore tool counts
    var tools = scr_api_get_available_tools();
    ramps_available = tools.ramps;
    springs_available = tools.springs;
    fans_available = tools.fans;
    
    state = GAME_STATE.PLACING;
    
    show_debug_message("Simulation reset");
}

/// @description Called when ball reaches goal
function on_goal_reached() {
    if (state != GAME_STATE.RUNNING) return;
    
    state = GAME_STATE.COMPLETE;
    physics_running = false;
    timer_elapsed = current_time - timer_start;
    
    show_debug_message("Puzzle complete! Time: " + string(timer_elapsed) + "ms");
    
    // Notify JavaScript
    scr_notify_puzzle_complete();
}

// Start initialization
init_game();
