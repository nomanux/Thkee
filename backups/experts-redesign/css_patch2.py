import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'w-reel' not in s:
    s+='''
/* Experts page: vertical intro video player, as wide as fits a 9:16 frame on screen */
@utility w-reel {
  width: min(24rem, calc((100dvh - 2rem) * 9 / 16));
}
'''
open(p,'w',encoding='utf-8').write(s)
