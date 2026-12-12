import sys,re
root=sys.argv[1]; p=root+"/src/App.tsx"; s=open(p).read().split("\n")
i=next(k for k,l in enumerate(s) if 'absolute left-1/2 top-0 w-148 h-106' in l)
depth=0; j=None
for k in range(i,len(s)):
    depth+=len(re.findall(r"<div\b",s[k]))-len(re.findall(r"</div>",s[k]))
    if depth==0: j=k; break
inner="\n".join(s[i+1:j])
assert "imgVector4" in inner and "live-orbit" in inner, "unexpected block"
indent=re.match(r"\s*",s[i]).group(0)
s=s[:i+1]+[indent+'  <ThkeeOrbit className="absolute inset-0 size-full" />']+s[j:]
t="\n".join(s)
t=t.replace('import Testimonials from "./components/Testimonials";','import Testimonials from "./components/Testimonials";\nimport ThkeeOrbit from "./components/ThkeeOrbit";',1)
for name in ["imgEllipse1914","imgVector4","imgEllipse1915","imgVector5","imgEllipse1916","imgEllipse1918","imgEllipse1919","imgIcon"]:
    if len(re.findall(r"\b"+name+r"\b",t))==1:
        t="\n".join(l for l in t.split("\n") if not l.startswith(f"const {name} ="))
open(p,"w").write(t); print("ok", i+1, j+1)
