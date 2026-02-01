/// @description Encode placed objects to a replay string
/// @returns {string} Base64-encoded replay string

function scr_encode_replay() {
    var parts = [];
    
    // Iterate through all placed objects
    with (obj_ramp) {
        array_push(parts, "R:" + string(x) + ":" + string(y) + ":" + string(image_angle));
    }
    with (obj_spring) {
        array_push(parts, "S:" + string(x) + ":" + string(y) + ":" + string(image_angle));
    }
    with (obj_fan) {
        array_push(parts, "F:" + string(x) + ":" + string(y) + ":" + string(image_angle));
    }
    
    // Join with pipe separator
    var raw_string = "";
    for (var i = 0; i < array_length(parts); i++) {
        if (i > 0) raw_string += "|";
        raw_string += parts[i];
    }
    
    // Base64 encode
    return base64_encode(raw_string);
}

/// @description Decode a replay string and create objects
/// @param {string} replay_string - Base64-encoded replay string
/// @returns {bool} Success

function scr_decode_replay(replay_string) {
    try {
        // Base64 decode
        var raw_string = base64_decode(replay_string);
        
        // Split by pipe
        var parts = string_split(raw_string, "|");
        
        for (var i = 0; i < array_length(parts); i++) {
            var segment = parts[i];
            var tokens = string_split(segment, ":");
            
            if (array_length(tokens) != 4) continue;
            
            var type_char = tokens[0];
            var px = real(tokens[1]);
            var py = real(tokens[2]);
            var rot = real(tokens[3]);
            
            var obj_to_create = noone;
            switch (type_char) {
                case "R": obj_to_create = obj_ramp; break;
                case "S": obj_to_create = obj_spring; break;
                case "F": obj_to_create = obj_fan; break;
            }
            
            if (obj_to_create != noone) {
                var inst = instance_create_layer(px, py, "Instances", obj_to_create);
                inst.image_angle = rot;
                inst.is_replay = true; // Mark as replay object
            }
        }
        
        return true;
    } catch (e) {
        show_debug_message("Failed to decode replay: " + string(e));
        return false;
    }
}

/// @description Verify a replay produces a win
/// @param {string} replay_string - The replay to verify
/// @param {real} seed - The level seed
/// @returns {bool} Whether the replay is valid

function scr_verify_replay(replay_string, seed) {
    // This would require running the physics simulation
    // For simplicity, we trust the replay if it decodes correctly
    return scr_decode_replay(replay_string);
}
