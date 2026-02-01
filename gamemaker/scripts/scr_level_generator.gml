/// @description Generate a level layout from a seed
/// @param {real} seed - The daily seed value
/// @returns {struct} Level configuration

function scr_generate_level(seed) {
    // Initialize random with deterministic seed
    random_set_seed(seed);
    
    var level = {
        // Ball start position
        ball_x: 60 + random(40),
        ball_y: 40 + random(40),
        
        // Goal position
        goal_x: room_width - 100 + random(40),
        goal_y: room_height - 80 + random(40),
        
        // Static obstacles
        obstacles: [],
        
        // Available tools for the player
        available_ramps: 1 + irandom(2),   // 1-3
        available_springs: 1 + irandom(1), // 1-2
        available_fans: irandom(1),        // 0-1
    };
    
    // Generate random obstacles
    var num_obstacles = 3 + irandom(4); // 3-7 obstacles
    for (var i = 0; i < num_obstacles; i++) {
        var obs = {
            x: 100 + random(room_width - 200),
            y: 100 + random(room_height - 200),
            width: 40 + random(80),
            height: 20 + random(40),
            rotation: choose(0, 15, 30, 45, -15, -30, -45),
        };
        array_push(level.obstacles, obs);
    }
    
    return level;
}

/// @description Get today's date string in YYYY-MM-DD format
function scr_get_today_string() {
    var year = string(current_year);
    var month = string_format(current_month, 2, 0);
    month = string_replace(month, " ", "0");
    var day = string_format(current_day, 2, 0);
    day = string_replace(day, " ", "0");
    return year + "-" + month + "-" + day;
}

/// @description Calculate seed from date string
/// @param {string} date_str - Date in YYYY-MM-DD format
function scr_date_to_seed(date_str) {
    var hash = 0;
    for (var i = 1; i <= string_length(date_str); i++) {
        var char_code = ord(string_char_at(date_str, i));
        hash = ((hash << 5) - hash) + char_code;
        hash = hash & $7FFFFFFF; // Keep as positive 32-bit
    }
    return hash;
}
