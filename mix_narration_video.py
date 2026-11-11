import asyncio
import edge_tts
import subprocess
import os
import shutil

FFMPEG = r"C:\Users\harsh\.gemini\antigravity\scratch\dispatch-agent-control-tower\node_modules\@ffmpeg-installer\win32-x64\ffmpeg.exe"
VOICE = "en-US-JennyNeural"

SCENES = [
    {
        "id": "scene1",
        "text": "Welcome to VayuPulse AI. Operator Mamata tracks 235 active shipments and 4 dispatch waves across 6 national hubs.",
        "delay_ms": 300
    },
    {
        "id": "scene2",
        "text": "In the NDR Queue, operators filter unreachable orders and launch the Batch Dispatch Matrix to send WhatsApp alerts with evening reattempt windows.",
        "delay_ms": 8000
    },
    {
        "id": "scene3",
        "text": "Consignees self-reschedule via a live portal link, choosing evening delivery and building security handover with instant real-time sync.",
        "delay_ms": 17500
    },
    {
        "id": "scene4",
        "text": "Our AI Co-Pilot diagnoses root causes for FADR anomalies, while the Address workbench pinpoints exact 4-meter DIGIPIN geocells.",
        "delay_ms": 26500
    },
    {
        "id": "scene5",
        "text": "Backed by DPDP statutory compliance and strict fleet safety locks, VayuPulse AI powers autonomous last-mile orchestration.",
        "delay_ms": 36500
    }
]

async def prepare_audio():
    os.makedirs("audio", exist_ok=True)
    for s in SCENES:
        path = f"audio/{s['id']}.mp3"
        print(f"Generating TTS for {s['id']}...")
        comm = edge_tts.Communicate(s['text'], VOICE, rate="+10%")
        await comm.save(path)
        print(f"Saved {path}")

def mix_and_produce_video():
    print("Building timed audio mix with ffmpeg...")
    
    # 5 inputs for the 5 scenes
    inputs = []
    for s in SCENES:
        inputs.extend(["-i", f"audio/{s['id']}.mp3"])
        
    filter_complex = (
        f"[0:a]adelay={SCENES[0]['delay_ms']}|{SCENES[0]['delay_ms']}[a0];"
        f"[1:a]adelay={SCENES[1]['delay_ms']}|{SCENES[1]['delay_ms']}[a1];"
        f"[2:a]adelay={SCENES[2]['delay_ms']}|{SCENES[2]['delay_ms']}[a2];"
        f"[3:a]adelay={SCENES[3]['delay_ms']}|{SCENES[3]['delay_ms']}[a3];"
        f"[4:a]adelay={SCENES[4]['delay_ms']}|{SCENES[4]['delay_ms']}[a4];"
        f"[a0][a1][a2][a3][a4]amix=inputs=5:duration=longest:dropout_transition=0,volume=1.3[aout]"
    )
    
    mixed_audio = "audio/master_narration_track.wav"
    mix_cmd = [FFMPEG, "-y"] + inputs + ["-filter_complex", filter_complex, "-map", "[aout]", mixed_audio]
    
    res = subprocess.run(mix_cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("Mix Error:", res.stderr)
        raise RuntimeError("Audio mixing failed")
    print(f"Master narration track generated at {mixed_audio}")

    # Now mux with the video
    src_video = "recordings/vayupulse_product_walkthrough_1080p.webm"
    out_mp4 = "recordings/vayupulse_product_walkthrough_with_narration_1080p.mp4"
    out_webm = "recordings/vayupulse_product_walkthrough_with_narration_1080p.webm"

    print("Producing MP4 with H.264 + AAC audio...")
    # Convert VP9 webm to MP4 H.264 with master narration
    mp4_cmd = [
        FFMPEG, "-y",
        "-i", src_video,
        "-i", mixed_audio,
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        out_mp4
    ]
    res_mp4 = subprocess.run(mp4_cmd, capture_output=True, text=True)
    if res_mp4.returncode != 0:
        print("MP4 Error:", res_mp4.stderr)
    else:
        print(f"Successfully generated MP4: {out_mp4}")

    print("Producing WebM with VP9 + Opus audio...")
    # Copy VP9 video and encode Opus audio into WebM
    webm_cmd = [
        FFMPEG, "-y",
        "-i", src_video,
        "-i", mixed_audio,
        "-c:v", "copy",
        "-c:a", "libopus",
        "-b:a", "128k",
        "-shortest",
        out_webm
    ]
    res_webm = subprocess.run(webm_cmd, capture_output=True, text=True)
    if res_webm.returncode != 0:
        print("WebM Error:", res_webm.stderr)
    else:
        print(f"Successfully generated WebM: {out_webm}")

    # Copy both deliverables to brain artifact media folder
    artifact_dir = r"C:\Users\harsh\.gemini\antigravity\brain\fd2046d7-fbc3-42fa-9908-96b7c8a794fd\media"
    os.makedirs(artifact_dir, exist_ok=True)
    
    shutil.copy2(out_mp4, os.path.join(artifact_dir, "vayupulse_product_walkthrough_with_narration_1080p.mp4"))
    shutil.copy2(out_webm, os.path.join(artifact_dir, "vayupulse_product_walkthrough_with_narration_1080p.webm"))
    print(f"Copied final videos to artifact media directory: {artifact_dir}")

async def main():
    await prepare_audio()
    mix_and_produce_video()

if __name__ == "__main__":
    asyncio.run(main())

