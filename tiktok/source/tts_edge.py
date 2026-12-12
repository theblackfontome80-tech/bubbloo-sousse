import json, sys, os, asyncio, subprocess, wave
import edge_tts
S = json.load(open('scripts.json')); VOICE = 'fr-FR-RemyMultilingualNeural'; PROXY = os.environ.get('HTTPS_PROXY')
async def one(text, mp3):
    for k in range(4):
        try:
            await edge_tts.Communicate(text, VOICE, rate='+6%', proxy=PROXY).save(mp3); return
        except Exception as e: print('retry', e); await asyncio.sleep(2)
async def main(names):
    for name in names:
        durs = []
        for i, line in enumerate(S[name]):
            mp3 = f'voice/{name}_{i}.mp3'; wav = f'voice/{name}_{i}.wav'
            await one(line, mp3)
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', mp3, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', '-ar', '44100', '-ac', '1', wav], check=True)
            with wave.open(wav) as w: durs.append(w.getnframes() / w.getframerate())
        json.dump({'lines': S[name], 'durs': durs}, open(f'voice/{name}.json', 'w'), ensure_ascii=False)
        print(name, round(sum(durs), 1), [round(d, 1) for d in durs])
asyncio.run(main(sys.argv[1:]))
