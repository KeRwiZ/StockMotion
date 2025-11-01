import os
import torch
import soundfile as sf
import moviepy.editor as mp
from transformers import pipeline
from diffusers import DiffusionPipeline
import numpy as np
import sys




# Fix Unicode error in Windows terminal
sys.stdout.reconfigure(encoding='utf-8')

print("✅ Running python/ai_pipeline.py (main pipeline)")

print("🟡 [1/9] Starting AI Pipeline...")

# Initialize AI models
print("🔊 [2/9] Initializing text-to-speech...")
tts = pipeline("text-to-speech", "microsoft/speecht5_tts")

print("🎨 [3/9] Initializing image generator (Stable Diffusion)...")
image_pipe = DiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5"
).to("cpu")  # Use .to("cuda") if GPU is available and supported

# Use random speaker embedding (can replace later)
speaker_embedding = torch.rand(1, 512)

def generate_video_from_text(text, output_path):
    print(f"\n🚀 [4/9] Generating video for input text:\n{text}\n")

    lines = [line.strip() for line in text.split('.') if line.strip()]
    if not lines:
        raise ValueError("❌ No valid sentences found in the text.")

    # Create temporary directories
    print("📁 [5/9] Creating temp folders for images and audio...")
    os.makedirs("temp_images", exist_ok=True)
    os.makedirs("temp_audio", exist_ok=True)

    clips = []

    for i, sentence in enumerate(lines):
        print(f"\n🖼️ [6/9] Processing sentence {i + 1}/{len(lines)}: '{sentence}'")

        # --- Generate Image ---
        print("    📸 Generating image...")
        image = image_pipe(sentence).images[0]
        image_path = f"temp_images/image_{i}.png"
        image.save(image_path)

        # --- Generate Audio ---
        print("    🔊 Generating audio...")
        result = tts(sentence, forward_params={"speaker_embeddings": speaker_embedding})
        audio = result["audio"]
        sampling_rate = result["sampling_rate"]

        # Normalize and save audio
        audio = audio / np.max(np.abs(audio)) * 0.9
        audio_path = f"temp_audio/audio_{i}.wav"
        sf.write(audio_path, audio, sampling_rate)

        # --- Create Video Clip ---
        print("    🎞️ Creating video clip...")
        clip_duration = len(audio) / sampling_rate
        image_clip = mp.ImageClip(image_path, duration=clip_duration)
        audio_clip = mp.AudioFileClip(audio_path)
        final_clip = image_clip.set_audio(audio_clip).resize((720, 480)).set_duration(clip_duration)

        clips.append(final_clip)

    # Combine all clips into one video
    print("\n🎬 [7/9] Concatenating all clips...")
    final_video = mp.concatenate_videoclips(clips, method="compose")

    # Write final video with working audio codec
    print("💾 [8/9] Writing final video to disk...")
    final_video.write_videofile(
        output_path,
        codec="libx264",
        audio_codec="libmp3lame",  # Use libmp3lame instead of AAC for wider compatibility
        fps=24,
        ffmpeg_params=["-b:a", "192k"]  # Optional: set audio bitrate
    )

    print(f"\n✅ [9/9] Video generation complete!\n📍 Saved to: {output_path}")

# Entry point for command-line usage
if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Generate video from text.")
    parser.add_argument("--text", required=True, help="Input text to generate video.")
    parser.add_argument("--output", required=True, help="Path to save the output video.")
    args = parser.parse_args()

    generate_video_from_text(args.text, args.output)
