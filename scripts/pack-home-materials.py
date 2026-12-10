"""Pack the three aligned Tan 685 passes, left to right, without changing their cut."""
import os
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1] / "public/robots"
for suffix, quality, peak, buffer in [("", "22", "9000k", "18000k"),
                                      ("-896", "23", "2800k", "5600k")]:
    cmd = [os.environ.get("FFMPEG", "ffmpeg"), "-nostdin", "-loglevel", "error", "-y"]
    for look in ["color", "clay", "wire"]:
        cmd += ["-threads", "2", "-i", str(root / f"tan685-{look}{suffix}.mp4")]
    subprocess.run([*cmd, "-filter_complex_threads", "2", "-filter_complex",
                    "[0:v][1:v][2:v]hstack=inputs=3[out]", "-map", "[out]", "-an",
                    "-c:v", "libx264", "-threads", "5", "-preset", "slow", "-crf", quality,
                    "-maxrate", peak, "-bufsize", buffer, "-pix_fmt", "yuv420p", "-g", "24",
                    "-keyint_min", "12", "-colorspace", "bt709", "-color_primaries", "bt709",
                    "-color_trc", "bt709", "-movflags", "+faststart",
                    str(root / f"tan685-materials{suffix}.mp4")], check=True)
