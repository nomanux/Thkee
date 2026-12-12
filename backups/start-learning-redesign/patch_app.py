import sys,re
root=sys.argv[1]
p=root+"/src/App.tsx"; s=open(p).read().split("\n")
i=next(k for k,l in enumerate(s) if l.strip()=="<Experts />")+1
assert "xl:h-101.5" in s[i], s[i]
j=next(k for k in range(i+1,len(s)) if s[k].startswith('      <div className="bg-amber-500/4'))
assert any("Start Learning on Your Terms" in l for l in s[i:j])
s=s[:i]+["      <StartLearning />"]+s[j:]
t="\n".join(s)
t=t.replace('import LiveStudio from "./components/LiveStudio";','import LiveStudio from "./components/LiveStudio";\nimport StartLearning from "./components/StartLearning";',1)
for name in ["imgEllipse12","imgEllipse13","imgEllipse14","imgEllipse15","imgHeroiconsSolidArrowUpRight"]:
    if len(re.findall(r"\b"+name+r"\b",t))==1:
        t="\n".join(l for l in t.split("\n") if not l.startswith(f"const {name} ="))
open(p,"w").write(t)
c=open(root+"/src/index.css").read()
if "bg-cta-glow" not in c:
    c=c.rstrip("\n")+"""

/* Start learning banner: warm light in the top right, faint grid that fades to the left. */
@utility bg-cta-glow {
  background-image: radial-gradient(55% 70% at 85% 10%, rgb(63 143 120 / 0.55), transparent 70%), radial-gradient(40% 50% at 70% 100%, rgb(255 178 13 / 0.12), transparent 70%);
}
@utility bg-cta-grid {
  background-image: linear-gradient(rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.05) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: linear-gradient(to left, black, transparent 75%);
}
"""
    open(root+"/src/index.css","w").write(c)
print("ok")
