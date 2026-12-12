import sys,re
root=sys.argv[1]; p=root+"/src/App.tsx"; t=open(p).read()
s=t.split("\n")
i=next(k for k,l in enumerate(s) if l.strip()=="<StartLearning />")+1
assert s[i].startswith('      <div className="bg-amber-500/4'), s[i]
j=next(k for k in range(i+1,len(s)) if s[k].startswith('      <div className="bg-white content-stretch flex flex-col gap-15 items-center justify-center py-18'))
assert any("Our well-wishers thought" in l for l in s[i:j])
s=s[:i]+["      <Testimonials />"]+s[j:]
t="\n".join(s)
# remove slider state + effect in LandingPage
a=t.index("  const [slide, setSlide] = useState(0);")
b=t.index("  const currentSlide = Math.min(slide, testimonialStops - 1);\n")+len("  const currentSlide = Math.min(slide, testimonialStops - 1);\n")
t=t[:a]+t[b:]
# remove testimonials data, card width, Star
a=t.index("const testimonialCardWidth = 431;"); b=t.index("const personalizedItems = [")
t=t[:a]+t[b:]
a=t.index("type StarProps = {"); b=t.index("type BackgroundMaskProps = {")
t=t[:a]+t[b:]
if len(re.findall(r"\bimgFrame40215\b",t))==1:
    t="\n".join(l for l in t.split("\n") if not l.startswith("const imgFrame40215 ="))
t=t.replace('import StartLearning from "./components/StartLearning";','import StartLearning from "./components/StartLearning";\nimport Testimonials from "./components/Testimonials";',1)
open(p,"w").write(t); print("ok")
