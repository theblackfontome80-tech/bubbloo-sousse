import json, sys, wave, io
from piper import PiperVoice
from piper.config import SynthesisConfig
v = PiperVoice.load('/tmp/claude-0/s/834778388854/scratchpad/tts/fr-siwis-medium.onnx')
_ph = v.phonemize
def phon(text):
    out = []
    for sent in _ph(text):
        out.append(['ŋ' if p == '\u0303' else p for p in sent])
    return out
v.phonemize = phon
S = json.load(open('scripts.json'))
for name in sys.argv[1:]:
    durs = []
    for i, line in enumerate(S[name]):
        p = f'voice/{name}_{i}.wav'
        with wave.open(p, 'wb') as w:
            v.synthesize_wav(line.replace('...', ','), w, syn_config=SynthesisConfig(length_scale=1.08, noise_scale=0.6, noise_w_scale=0.8))
        with wave.open(p) as w: durs.append(w.getnframes() / w.getframerate())
    json.dump({'lines': S[name], 'durs': durs}, open(f'voice/{name}.json', 'w'), ensure_ascii=False)
    print(name, round(sum(durs), 1), 's', len(durs))
