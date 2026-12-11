"""Encode the new Tan 685 triptychs with --frames DIR, or pack the legacy video passes."""
import argparse
import json
import os
from pathlib import Path
import subprocess

site = Path(__file__).resolve().parents[1]
root = site / "public/robots"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--frames", type=Path, help="Full-size color/clay/wire strips in movie order, f0000.jpg onward")
parser.add_argument("--output", type=Path, default=root)
args = parser.parse_args()
if args.frames:
    poses = json.loads((site / "src/scripts/home-robot/movie-poses.json").read_text(encoding="utf-8"))
    for frame in range(poses["frames"]):
        path = args.frames / f"f{frame:04d}.jpg"
        if not path.is_file():
            parser.error(f"Missing frame: {path}")
args.output.mkdir(parents=True, exist_ok=True)

for suffix, quality, peak, buffer in [("", "22", "9000k", "18000k"),
                                      ("-896", "23", "2800k", "5600k")]:
    cmd = [os.environ.get("FFMPEG", "ffmpeg"), "-nostdin", "-loglevel", "error", "-y"]
    if args.frames:
        # Encode once from the 3-up master. The old single-look clips use the previous mesh.
        # Allow finer scarf texture through motion while limiting streaming peaks.
        height, threads, quality, peak, buffer = (
            (896, "9", "20", "3180k", "5200k") if suffix else (1280, "9", "18", "9800k", "16000k")
        )
        # Five references keep the 3840-wide strip within the original AVC 5.0 decoder budget.
        compression = ["-preset", "slower", "-refs", "5", "-level:v", "5.0"]
        cmd += ["-threads", "3", "-framerate", str(poses["fps"]), "-start_number", "0",
                "-i", str(args.frames / "f%04d.jpg"), "-frames:v", str(poses["frames"]),
                "-vf", f"scale={height * 3}:{height}:in_range=full:out_range=tv:"
                       "in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos,format=yuv420p"]
    else:
        threads = "5"
        compression = ["-preset", "slow"]
        for look in ["color", "clay", "wire"]:
            cmd += ["-threads", "2", "-i", str(root / f"tan685-{look}{suffix}.mp4")]
        cmd += ["-filter_complex_threads", "2", "-filter_complex",
                "[0:v][1:v][2:v]hstack=inputs=3[out]", "-map", "[out]"]
    subprocess.run([*cmd, "-an",
                    "-c:v", "libx264", "-threads", threads, *compression, "-crf", quality,
                    "-maxrate", peak, "-bufsize", buffer, "-pix_fmt", "yuv420p", "-g", "24",
                    "-keyint_min", "12", "-colorspace", "bt709", "-color_primaries", "bt709",
                    "-color_trc", "bt709", "-movflags", "+faststart",
                    str(args.output / f"tan685-materials{suffix}.mp4")], check=True)
