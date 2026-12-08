"""Recorta a pessoa do fundo e rastreia a cabeça.

Uso: python3 cutout.py VIDEO_1080x1920.mp4 public/pessoa-alpha.webm src/faceTrack.json
- webm VP9 com transparência (abre no Remotion com <OffthreadVideo transparent>).
- faceTrack.json: por frame do bruto, [x0, y0, x1, y_queixo] da cabeça (cabelo + rosto) em px.
Leva cerca de 3 a 5 frames por segundo em 4 núcleos. Rode em segundo plano e acompanhe o log.
"""
import json, os, subprocess, sys
import numpy as np, mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

src, out_webm, out_track = sys.argv[1:4]
D = os.environ.get("CUTOUT_DIR", os.path.expanduser("~/.cache/video-cutout"))
probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().split(",")
W, H = int(probe[0]), int(probe[1])
num, den = probe[2].split("/"); fps = float(num) / float(den)

seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=f"{D}/selfie_multiclass.tflite"),
    running_mode=vision.RunningMode.VIDEO, output_confidence_masks=True))
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "6M", "-deadline", "realtime", "-cpu-used", "8",
                        "-row-mt", "1", "-auto-alt-ref", "0", out_webm], stdin=subprocess.PIPE)
prev, track, i = None, [], 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    r = seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(fr)), int(i * 1000 / fps))
    m = [np.squeeze(c.numpy_view()) for c in r.confidence_masks]  # 0 fundo, 1 cabelo, 2 pele, 3 rosto, 4 roupa, 5 outros
    a = 1 - m[0]
    a = a if prev is None else 0.6 * a + 0.4 * prev  # suaviza no tempo (menos tremido na borda)
    prev = a
    alpha = np.clip((a - 0.15) / 0.7, 0, 1)
    enc.stdin.write(np.dstack([fr, (alpha * 255).astype(np.uint8)]).tobytes())
    face, head = m[3] > 0.5, (m[3] > 0.5) | (m[1] > 0.5)
    if head.any():
        ys, xs = np.where(head[::4, ::4])
        fy = np.where(face[::4, ::4])[0] if face.any() else ys
        track.append([int(xs.min() * 4), int(ys.min() * 4), int(xs.max() * 4), int(fy.max() * 4)])
    else:
        track.append(track[-1] if track else [W // 4, H // 4, 3 * W // 4, H // 2])
    i += 1
    if i % 150 == 0:
        print(i, flush=True)
enc.stdin.close(); enc.wait()
json.dump(track, open(out_track, "w"))
print("done", i)
