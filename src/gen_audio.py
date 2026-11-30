import json, os, sys, wave, subprocess, base64, hashlib
from piper import PiperVoice
B = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(B, 'data.json')))
voice = PiperVoice.load(os.path.join(B, 'ona.onnx'))
N, E = set(), set()
for k, v in D['frame'].items():
    if 's' in v: N.add(v['s'])
for p in D['people']:
    for x in [p] + ([dict(p, **p['m'])] if 'm' in p else []):
        N.update([x['s'], x['sp'], 'Vull que %s es trobi l\'elf' % x['sp']]); E.add(x['yn'])
for v in D['verbs']:
    N.update([v['s'], v['sg']]); E.update([v['qObj'], v['qPlace'], v['yn']])
    for o in v['objs']:
        ob = D['objs'][o]; N.update([ob['s'], ob['sp']])
        for pl in v['places']:
            pp = D['places'][pl]; N.update([pp['s'], pp['sp']])
            N.add('%s %s %s' % (v['sg'], ob['sp'], pp['sp']))
E.update(D['elf'].values())
N.update(D['girl'].values())
cache = os.path.join(B, 'acache'); os.makedirs(cache, exist_ok=True)
out = {}
def synth(text, kind):
    h = hashlib.md5((kind + '|' + text).encode()).hexdigest()
    ogg = os.path.join(cache, h + '.ogg')
    if not os.path.exists(ogg):
        wav = os.path.join(cache, h + '.wav')
        t = text[0].upper() + text[1:]
        if t[-1] not in '.!?': t += '.'
        with wave.open(wav, 'wb') as w:
            voice.synthesize_wav(t, w)
        af = 'asetrate=22050*1.27,aresample=22050,atempo=0.9,volume=1.1' if kind == 'E' else 'volume=1.0'
        af += ',silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.08'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', af, '-ac', '1', '-c:a', 'libopus', '-b:a', '22k', ogg], check=True)
        os.remove(wav)
    return 'data:audio/ogg;base64,' + base64.b64encode(open(ogg, 'rb').read()).decode()
for t in sorted(N): out['N|' + t] = synth(t, 'N')
for t in sorted(E): out['E|' + t] = synth(t, 'E')
json.dump(out, open(os.path.join(B, 'voice.json'), 'w'), ensure_ascii=False)
print(len(N), len(E), sum(len(v) for v in out.values()) // 1024, 'KB')
