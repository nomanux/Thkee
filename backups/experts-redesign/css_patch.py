import sys
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
if 'story-progress' not in s:
    s+='''
/* Experts page: learner stories */
@utility grid-cols-before-after {
  grid-template-columns: minmax(0, 1fr) 32px minmax(0, 1fr);
}
@keyframes story-progress { from { width: 0%; } to { width: 100%; } }
.story-progress { animation: story-progress 7s linear both; }
'''
open(p,'w',encoding='utf-8').write(s)
