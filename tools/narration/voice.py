"""Records the narrator: reads every paragraph of a script several times, in one designed voice.
  python3 voice.py <model dir with vd/ and base/> <script.py> <takes dir> [takes]
Qwen3-TTS 1.7B (Apache 2.0): VoiceDesign invents the narrator once from the description below; Base then reads the script
in that same voice, so every paragraph is the same man. Existing takes are kept; delete one to have it read again."""
import sys,os,runpy,hashlib,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
root,script,out=sys.argv[1:4];takes=int(sys.argv[4]) if len(sys.argv)>4 else 3
WHO=("American man in his late fifties, a veteran documentary narrator. Deep, warm, slightly gravelly baritone with a rich chest resonance. "
     "Speaks slowly and quietly, close to the microphone, with natural pauses, real wonder and complete confidence. Intimate and cinematic, "
     "never salesy, never announcer-like.")
SAID="When people imagine a data center in space, they picture something enormous. A campus, hanging in the dark. That isn't what's coming."
os.makedirs(out,exist_ok=True);ref=out+'/narrator.wav'
load=lambda d:Qwen3TTSModel.from_pretrained(f'{root}/{d}',device_map='cpu',dtype=torch.bfloat16)
if not os.path.exists(ref):
    torch.manual_seed(11);w,sr=load('vd').generate_voice_design(text=SAID,language='English',instruct=WHO);sf.write(ref,w[0],sr)
m=load('base');prompt=m.create_voice_clone_prompt(ref_audio=ref,ref_text=SAID)
for n in range(takes):
    for t0,t1,text in runpy.run_path(script)['LINES']:
        f=f'{out}/{hashlib.sha1(text.encode()).hexdigest()[:10]}-{n}.wav'
        if os.path.exists(f):continue
        torch.manual_seed(100*n+int(t0));w,sr=m.generate_voice_clone(text=text,language='English',voice_clone_prompt=prompt);sf.write(f,w[0],sr)
        print(f'take {n} {t0:6.1f} {len(w[0])/sr:5.1f} s of {t1-t0:4.1f}  {text[:50]}',flush=True)
