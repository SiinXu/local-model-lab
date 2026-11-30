# Fails if a non-Chinese page contains Chinese text. Japanese pages may use kanji, but not Simplified-only characters.
import re,glob,sys
SIMP=set('们这个么吗呢说时对发过动进现种为关开从样车门问间题让认识读话应该书长东边见载运据构简积证务换录类览设备笔记许软装网页显实项选择册')
bad=[]
for f in glob.glob('public/**/*.html',recursive=True):
    lang=f.split('/')[1]
    if lang.startswith('zh'): continue
    t=open(f,encoding='utf-8').read()
    for a in ('简体中文','繁體中文','日本語'): t=t.replace(a,'')
    hits=[c for c in t if c in SIMP] if lang=='ja' else re.findall(r'[\u3400-\u9fff\uf900-\ufaff]',t)
    if hits: bad.append(f"{f}: {''.join(sorted(set(hits)))[:20]}")
print('\n'.join(bad) or 'i18n check ok'); sys.exit(1 if bad else 0)
