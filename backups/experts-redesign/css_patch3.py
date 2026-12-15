import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'scan-line' not in s:
    s+='''
/* Experts page: futuristic expert cards */
@utility shadow-neon {
  box-shadow: 0 0 0 1px rgba(52, 211, 153, 0.35), 0 12px 40px -12px rgba(52, 211, 153, 0.55);
}
@utility hud-grid {
  background-image: linear-gradient(rgba(110, 231, 183, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(110, 231, 183, 0.08) 1px, transparent 1px);
  background-size: 24px 24px;
}
@keyframes scan-line { from { top: 0%; } to { top: 100%; } }
.scan-line { animation: scan-line 2.4s linear infinite; }
@media (prefers-reduced-motion: reduce) { .scan-line { animation: none; display: none; } }
'''
open(p,'w',encoding='utf-8').write(s)
