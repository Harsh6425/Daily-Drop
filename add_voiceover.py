"""
Daily Drop - Add TTS Voiceover to Video
This script generates text-to-speech audio from the voiceover script
and merges it with the screen recording video.
"""

import subprocess
import os
import sys

# Check for required packages
try:
    import pyttsx3
except ImportError:
    print("Installing pyttsx3...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "pyttsx3"])
    import pyttsx3

# Configuration
VIDEO_FILE = "Screen Recording 2026-01-31 233701.mp4"
AUDIO_FILE = "voiceover_audio.mp3"
OUTPUT_FILE = "Daily_Drop_Demo_with_Voiceover.mp4"

# Full voiceover script text
VOICEOVER_TEXT = """
Welcome to Daily Drop - a physics-based puzzle game built for the Reddit Daily Games Hackathon!

Your goal is simple: guide the purple ball to the green target using placement tools like ramps, bumpers, and fans.

Every day, there's a brand new puzzle - and here's the cool part - it's the same puzzle for everyone in the world. So you can compete with friends to see who solves it fastest!

You have three main tools: Ramps that you can rotate to different angles... Bumpers that bounce the ball in any direction... And fans that push the ball upward with wind force.

Want more challenge? Switch to Practice Mode for unlimited levels that get progressively harder. Start easy, then work your way up to expert difficulty!

Once you've placed your tools, hit Run and watch the physics do its magic. When the ball reaches the goal - victory!

Daily Drop - a new puzzle every day. Built for Reddit. Try it now!
"""

def generate_tts_audio():
    """Generate TTS audio from the voiceover script"""
    print("🎤 Generating text-to-speech audio...")
    
    engine = pyttsx3.init()
    
    # Configure voice settings
    engine.setProperty('rate', 150)  # Speed (words per minute)
    engine.setProperty('volume', 1.0)  # Volume (0.0 to 1.0)
    
    # Get available voices and select a good one
    voices = engine.getProperty('voices')
    
    # Try to find a female voice (often sounds better for demos)
    for voice in voices:
        if 'zira' in voice.name.lower() or 'female' in voice.name.lower():
            engine.setProperty('voice', voice.id)
            print(f"   Using voice: {voice.name}")
            break
    else:
        # Use first available voice
        if voices:
            engine.setProperty('voice', voices[0].id)
            print(f"   Using voice: {voices[0].name}")
    
    # Save audio to file
    wav_file = "voiceover_audio.wav"
    engine.save_to_file(VOICEOVER_TEXT.strip(), wav_file)
    engine.runAndWait()
    
    print(f"   ✅ Audio saved to {wav_file}")
    return wav_file

def convert_to_mp3(wav_file):
    """Convert WAV to MP3 using FFmpeg"""
    print("🔄 Converting to MP3...")
    
    mp3_file = AUDIO_FILE
    cmd = [
        'ffmpeg', '-y',
        '-i', wav_file,
        '-codec:a', 'libmp3lame',
        '-qscale:a', '2',
        mp3_file
    ]
    
    try:
        subprocess.run(cmd, check=True, capture_output=True)
        print(f"   ✅ Converted to {mp3_file}")
        # Clean up WAV file
        os.remove(wav_file)
        return mp3_file
    except FileNotFoundError:
        print("   ⚠️ FFmpeg not found - keeping WAV format")
        return wav_file
    except subprocess.CalledProcessError as e:
        print(f"   ⚠️ Conversion failed: {e}")
        return wav_file

def merge_audio_video(audio_file):
    """Merge audio with video using FFmpeg"""
    print("🎬 Merging audio with video...")
    
    if not os.path.exists(VIDEO_FILE):
        print(f"   ❌ Video file not found: {VIDEO_FILE}")
        return False
    
    # FFmpeg command to add audio to video
    # This replaces any existing audio with the new voiceover
    cmd = [
        'ffmpeg', '-y',
        '-i', VIDEO_FILE,          # Input video
        '-i', audio_file,           # Input audio (voiceover)
        '-c:v', 'copy',             # Copy video codec (fast)
        '-c:a', 'aac',              # Encode audio as AAC
        '-map', '0:v:0',            # Use video from first input
        '-map', '1:a:0',            # Use audio from second input
        '-shortest',                # End when shortest stream ends
        OUTPUT_FILE
    ]
    
    try:
        result = subprocess.run(cmd, check=True, capture_output=True, text=True)
        print(f"   ✅ Video with voiceover saved to: {OUTPUT_FILE}")
        return True
    except FileNotFoundError:
        print("\n   ❌ FFmpeg not found!")
        print("   Please install FFmpeg:")
        print("   1. Download from: https://ffmpeg.org/download.html")
        print("   2. Or run: winget install FFmpeg")
        print(f"\n   Audio file ready at: {audio_file}")
        print("   You can manually merge using a video editor.")
        return False
    except subprocess.CalledProcessError as e:
        print(f"   ❌ Merge failed: {e.stderr}")
        return False

def main():
    print("=" * 50)
    print("🎮 Daily Drop - Adding Voiceover to Demo Video")
    print("=" * 50)
    print()
    
    # Step 1: Generate TTS audio
    wav_file = generate_tts_audio()
    
    # Step 2: Convert to MP3 (optional, requires FFmpeg)
    audio_file = convert_to_mp3(wav_file)
    
    # Step 3: Merge audio with video
    success = merge_audio_video(audio_file)
    
    print()
    print("=" * 50)
    if success:
        print(f"🎉 Done! Your video with voiceover is ready:")
        print(f"   📁 {OUTPUT_FILE}")
    else:
        print(f"⚠️ Audio generated but merge requires FFmpeg.")
        print(f"   Audio file: {audio_file}")
    print("=" * 50)

if __name__ == "__main__":
    main()
