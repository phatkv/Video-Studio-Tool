"""Run every test and print one line per test: ĐẠT / LỖI / BỎ QUA.
A test fails when it exits non-zero, raises, or the page reports a JavaScript error."""
import subprocess, sys, time, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
tests = sorted(HERE.glob('t*.py'), key=lambda p: int(re.match(r't(\d+)', p.name).group(1)))
bad = 0
for t in tests:
    t0 = time.time()
    r = subprocess.run([sys.executable, str(t)], cwd=HERE, capture_output=True, text=True, timeout=1800)
    out = r.stdout + r.stderr
    err = r.returncode != 0 or 'Traceback' in out or re.search(r'PAGEERR|pageerror|\bERR [A-Z]', out)
    skip = 'BỎ QUA:' in out
    st = 'BỎ QUA' if skip and not err else ('LỖI' if err else 'ĐẠT')
    bad += st == 'LỖI'
    print(f'{st:7} {t.name:28} {time.time() - t0:6.1f}s')
    if st == 'LỖI':
        print('   ' + '\n   '.join(out.strip().splitlines()[-8:]))
print('Tất cả đạt' if not bad else f'{bad} bài lỗi')
sys.exit(1 if bad else 0)
