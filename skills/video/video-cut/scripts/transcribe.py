"""Transcreve a fala e mapeia as pausas.

Uso: python3 transcribe.py VIDEO.mp4 SAIDA.json [--lang pt]
Saída: {"asr": [{start,end,text}], "speech": [[start,end], ...], "duration": s}
- asr: frases do Whisper (o texto pode ter erros, corrija pelo roteiro).
- speech: trechos com voz, separados por pausas de 0,12 s ou mais (ffmpeg silencedetect).
"""
import json, os, re, subprocess, sys, tempfile
import soundfile as sf, sherpa_onnx

video, out = sys.argv[1], sys.argv[2]
lang = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "pt"
D = os.environ.get("ASR_DIR", os.path.expanduser("~/.cache/video-cut"))
wav = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-ar", "16000", "-ac", "1", wav], check=True)

m = f"{D}/sherpa-onnx-whisper-small/"
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=m + "small-encoder.int8.onnx", decoder=m + "small-decoder.int8.onnx", tokens=m + "small-tokens.txt", language=lang, task="transcribe", num_threads=os.cpu_count() or 4)
cfg = sherpa_onnx.VadModelConfig()
cfg.silero_vad.model = f"{D}/silero_vad.onnx"
cfg.silero_vad.min_silence_duration = 0.25
cfg.silero_vad.max_speech_duration = 15
cfg.sample_rate = 16000
vad = sherpa_onnx.VoiceActivityDetector(cfg, buffer_size_in_seconds=300)
a, sr = sf.read(wav, dtype="float32")
asr = []

def drain():
    while not vad.empty():
        s = vad.front
        st = rec.create_stream(); st.accept_waveform(sr, s.samples); rec.decode_stream(st)
        asr.append({"start": round(s.start / sr, 2), "end": round((s.start + len(s.samples)) / sr, 2), "text": st.result.text.strip()})
        vad.pop()

w = cfg.silero_vad.window_size
for i in range(0, len(a), w):
    vad.accept_waveform(a[i:i + w]); drain()
vad.flush(); drain()

# trechos de voz entre pausas
log = subprocess.run(["ffmpeg", "-i", wav, "-af", "silencedetect=n=-32dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
dur = len(a) / sr
speech, cur = [], 0.0
for s0, e0 in zip(starts, ends + [dur]):
    if s0 - cur > 0.08:
        speech.append([round(cur, 2), round(s0, 2)])
    cur = e0
if dur - cur > 0.08:
    speech.append([round(cur, 2), round(dur, 2)])
json.dump({"asr": asr, "speech": speech, "duration": round(dur, 2)}, open(out, "w"), ensure_ascii=False, indent=1)
for s in asr:
    print(s["start"], s["end"], s["text"])
print(f"{len(speech)} trechos de voz")
os.remove(wav)
