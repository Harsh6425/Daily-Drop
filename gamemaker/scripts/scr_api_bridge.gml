/// @description API Bridge for communicating with Devvit server
/// These functions use JavaScript extension calls to communicate with the web wrapper

// Global variables for API state
global.api_puzzle_data = undefined;
global.api_user_streak = 0;
global.api_submit_callback = undefined;

/// @description Initialize and fetch puzzle data from the server
function scr_api_init() {
    // Call the JavaScript API bridge
    var js_code = @"
        (async function() {
            try {
                const puzzle = await window.DailyDropAPI.init();
                return JSON.stringify(puzzle);
            } catch (e) {
                return JSON.stringify({ error: e.message });
            }
        })()
    ";
    
    var result = browser_input_capture(false); // Release any captured input first
    // Note: Actual implementation requires gml_pragma and js_extension
    // This is a template showing the pattern
    
    show_debug_message("API Init called - implement with js extension");
}

/// @description Submit a solution to the server
/// @param {real} completion_time_ms - Time to complete in milliseconds
function scr_api_submit_solution(completion_time_ms) {
    var replay_string = scr_encode_replay();
    
    // Call JavaScript API
    var js_code = "window.DailyDropAPI.submitSolution('" + replay_string + "', " + string(completion_time_ms) + ")";
    
    show_debug_message("Submitting solution: " + replay_string + " in " + string(completion_time_ms) + "ms");
    
    // For HTML5, use external JavaScript call
    // The actual implementation depends on your extension setup
}

/// @description Notify JavaScript that the puzzle is complete
function scr_notify_puzzle_complete() {
    // Call the global JavaScript function
    // window.onPuzzleComplete() is defined in game-init.js
    
    var js_code = @"
        if (window.onPuzzleComplete) {
            window.onPuzzleComplete();
        }
    ";
    
    show_debug_message("Puzzle complete notification sent");
}

/// @description Get the puzzle seed from the API (fallback to local generation)
function scr_api_get_seed() {
    if (global.api_puzzle_data != undefined) {
        return global.api_puzzle_data.seed;
    }
    
    // Fallback: generate seed from current date
    var date_str = scr_get_today_string();
    return scr_date_to_seed(date_str);
}

/// @description Get available tools from API data
function scr_api_get_available_tools() {
    if (global.api_puzzle_data != undefined && variable_struct_exists(global.api_puzzle_data, "availableTools")) {
        return global.api_puzzle_data.availableTools;
    }
    
    // Fallback defaults
    return {
        ramps: 2,
        springs: 1,
        fans: 1
    };
}
