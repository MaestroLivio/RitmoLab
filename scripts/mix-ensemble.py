"""Render privately from Live WAVs. Run from repo root before replacing any MP3."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json
import re
import subprocess
import sys
import numpy as np

root = Path('exports/ponte-studio')
dest = root / 'ensemble-mix'
score = json.loads((root / 'ensemble.json').read_text())
rate = 48000
raw = ['-f', 'f32le', '-ar', str(rate), '-ac', '2']


def ff(*args, audio=None):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *args],
                          input=audio, capture_output=True, check=True)


def read(path, start=0, size=None):
    seek = ['-ss', str(start * 60 / 76)] if start else []
    limit = ['-t', str(size / rate)] if size else []
    buf = ff(*seek, '-i', path, *limit, *raw, '-').stdout
    return np.frombuffer(buf, dtype='<f4').reshape(-1, 2).copy()


def levels(data):
    log = ff(*raw, '-i', '-', '-af', 'loudnorm=print_format=summary',
             '-f', 'null', '-', audio=data.tobytes()).stderr.decode()
    level, peak = map(float, re.findall(r'Input (?:Integrated|True Peak):\s+([+\d.-]+)', log))
    return level, peak


def mix(c):
    name = c['file'] + '.mp3'
    original = read(root / 'prima-ensemble' / name)
    size = len(original)
    base = read(root / (c['master'] + '.wav'), c['start'], size)
    if abs(len(base)-size)>2:
        raise ValueError(name)
    base = np.pad(base[:size], ((0,max(0,size-len(base))),(0,0)))
    # Check source identity and alignment outside the old fades.
    ref = original[2400:-14400:8, 0]
    corr = max(np.corrcoef(ref, base[2400+i:-14400+i:8, 0])[0, 1] for i in [-1,0,1])
    if corr < .97:
        raise ValueError((name, corr))
    if '--check' in sys.argv:
        return corr
    extra = read(root / 'Ensemble.wav', c['offset'], size)
    assert extra.shape == base.shape
    for a,z in c['stops']:
        start, stop = [round(t*rate*60/c['bpm']) for t in (a,z)]
        fade = min(start, 2400)
        if fade:
            extra[start-fade:start] *= np.linspace(1,0,fade)[:,None]
        extra[start:stop] = 0
    for layer in (base,extra):
        layer[:96] *= np.linspace(0,1,96)[:,None]
        layer[-6720:] *= np.linspace(1,0,6720)[:,None]
    base_l, _ = levels(base)
    extra_l, extra_peak = levels(extra)
    # Live normalizes the entire floating-point export to one full-scale sample.
    assert np.isfinite(extra_l) and np.count_nonzero(np.abs(extra)>=1) <= 1, (name,extra_peak)
    margin = 7 if name.startswith('studio/') else 10 if name.startswith('piloti/m') else 8.5
    if name in ['piloti/duetto.mp3','piloti/bordone.mp3','piloti/battito.mp3']:
        margin = 12
    combined = base + extra * 10**((base_l-extra_l-margin)/20)
    loud, peak = levels(combined)
    gain = min(-17.8-loud, -2.35-peak)
    path = dest / name
    path.parent.mkdir(parents=True,exist_ok=True)
    for attempt in range(3):
        ff('-y', *raw, '-i', '-', '-af', f'volume={gain}dB', '-b:a',
           '160k' if name.startswith('studio/') else '224k',
           '-metadata','artist=RitmoLab','-metadata','title='+path.stem+' · Ensemble',
           path, audio=combined.tobytes())
        decoded = read(path)
        assert len(decoded)==size
        level, tp = levels(decoded)
        if tp <= -2:
            break
        gain -= tp+2.35
    assert tp <= -2 and -23 < level < -17, (name,level,tp)
    excerpt = levels(decoded[round(4*60/76*rate):round(16*60/76*rate)])[0] if name.startswith('ponte-') else None
    return [name,size,round(float(corr),4),extra_l,level,tp,excerpt]


if __name__ == '__main__':
    with ThreadPoolExecutor(3) as pool:
        rows = list(pool.map(mix, score['cues']))
    if '--check' in sys.argv:
        print(len(rows), min(rows))
    else:
        (dest / 'levels.json').write_text(json.dumps(rows,indent=2))
        print(len(rows),min(r[4] for r in rows),max(r[4] for r in rows),max(r[5] for r in rows),rows[-7:])
