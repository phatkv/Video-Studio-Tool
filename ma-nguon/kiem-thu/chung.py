"""Shared settings for the test scripts: bundle path, browser, fixtures, output folder.
Every test imports this, so the suite runs from any machine with Chrome/Edge + `pip install playwright`."""
import os, platform, subprocess, shutil
from pathlib import Path
HERE = Path(__file__).resolve().parent
BUNDLE = (HERE.parent.parent / 'index.html').resolve()
URL = BUNDLE.as_uri()
FIX = HERE / 'du-lieu'                    # fixtures (made by make_fixtures)
OUT = HERE / 'ket-qua'                    # screenshots and outputs
OUT.mkdir(exist_ok=True)
MB = str(HERE.parent.parent / 'vendor' / 'mp4box.all.min.js')
AXE = FIX / 'axe.min.js'
DEMO_IMG = Path(os.environ.get('ANH_DEMO', HERE.parent / 'demo' / 'anh'))   # photos for the camera tests (not shipped)

def _chrome():
    if os.environ.get('CHROME'):
        return os.environ['CHROME']
    c = {'Darwin': ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
         'Windows': [os.path.expandvars(r'%ProgramFiles%\Google\Chrome\Application\chrome.exe'), os.path.expandvars(r'%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe')]
         }.get(platform.system(), ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'])
    return next((x for x in c if os.path.exists(x)), None)
CHROME = _chrome()
SOFT_GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] if os.environ.get('PHAN_MEM') or platform.system() == 'Linux' else []

def launch_kw(args=()):
    kw = {'args': list(args) + SOFT_GL}
    if CHROME:
        kw['executable_path'] = CHROME
    return kw

async def prep(pg, welcome=False, mode='pro'):
    """Skip the first-run welcome screen (unless a test checks it), pick the UI mode and open every panel group before the page loads."""
    if not welcome:
        await pg.add_init_script(f"try{{localStorage.setItem('xuong-video-welcomed','1');localStorage.setItem('xuong-video-ui','{mode}');localStorage.setItem('xuong-video-fold',JSON.stringify({{__all:true}}))}}catch(e){{}}")

def make_fixtures():
    """Short test clips made with ffmpeg (colour bars + tone)."""
    FIX.mkdir(exist_ok=True)
    ff = shutil.which('ffmpeg')
    for name, dur in (('clip.mp4', 4), ('clip12.mp4', 12)):
        p = FIX / name
        if p.exists() or not ff:
            continue
        subprocess.run([ff, '-v', 'error', '-y', '-f', 'lavfi', '-i', f'testsrc2=size=1280x720:rate=30:duration={dur}', '-f', 'lavfi', '-i', f'sine=frequency=440:duration={dur}',
                        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-c:a', 'aac', '-shortest', str(p)], check=True)
make_fixtures()
