#!/usr/bin/env python3
"""Синтез русской озвучки офлайн (лаборатория озвучки).

Piper (onnx) + eSpeak-фонемизатор. Модель голоса скачивается отдельно
(см. README, tools/README-voice.md), в репозиторий не попадает.
"""
import json, os, sys, wave, argparse
import numpy as np
import onnxruntime as ort
from piper.phonemize_espeak import EspeakPhonemizer

OUT = '/tmp/tts_out'
os.makedirs(OUT, exist_ok=True)

def synth(cfg_path, model_path, text, out_wav, length_scale=1.0, noise_scale=0.667, noise_w=0.8):
    cfg = json.load(open(cfg_path))
    pmap = cfg['phoneme_id_map']
    sr = cfg['audio']['sample_rate']
    sess = ort.InferenceSession(model_path, providers=['CPUExecutionProvider'])
    ph = EspeakPhonemizer()
    voice = cfg.get('espeak', {}).get('voice', 'ru')
    sentences = ph.phonemize(voice, text)
    ids = []
    for sent in sentences:
        ids.append(pmap.get('^', [1])[0])
        for p in sent:
            if p in pmap:
                ids.extend(pmap[p])
                if p in ' \t':
                    continue
        ids.extend([pmap['$'][0] if '$' in pmap else 2, 0])
    x = np.array(ids, dtype=np.int64).reshape(1, -1)
    xlen = np.array([x.shape[1]], dtype=np.int64)
    scales = np.array([noise_scale, length_scale, noise_w], dtype=np.float32)
    audio = sess.run(None, {'input': x, 'input_lengths': xlen, 'scales': scales})[0]
    wav = np.clip(audio.reshape(-1), -1.0, 1.0)
    pcm = (wav * 32767).astype(np.int16)
    with wave.open(out_wav, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr)
        f.writeframes(pcm.tobytes())
    return len(pcm) / sr

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--cfg', required=True)
    ap.add_argument('--model', required=True)
    ap.add_argument('--text', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--length', type=float, default=1.0)
    a = ap.parse_args()
    dur = synth(a.cfg, a.model, a.text, a.out, a.length)
    print(f'{a.out}: {dur:.2f}s')
