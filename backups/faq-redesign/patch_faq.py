import sys,re
root=sys.argv[1]; p=root+"/src/App.tsx"; t=open(p).read()
s=t.split("\n")
# 1. replace the FAQ section wrapper with <Faq />
i=next(k for k,l in enumerate(s) if '<div id="faq"' in l)
depth=0; j=None
for k in range(i,len(s)):
    depth+=len(re.findall(r"<div\b",s[k]))-len(re.findall(r"</div>",s[k]))
    if depth==0: j=k; break
assert any("Frequently Asked Questions" in l for l in s[i:j+1]) and any("<Faq />" in l for l in s[i:j+1])
s=s[:i]+["      <Faq />"]+s[j+1:]
t="\n".join(s)
# 2. remove the old Faq function
a=t.index("function Faq() {"); b=t.index("function Newsletter() {")
t=t[:a]+t[b:]
# 3. imports and dead constants
t=t.replace('import { faqs } from "./data";\n',"",1)
t=t.replace('import Experts from "./components/Experts";','import Experts from "./components/Experts";\nimport Faq from "./components/Faq";',1)
for name in ["imgMinusSign","imgAdd01"]:
    if len(re.findall(r"\b"+name+r"\b",t))==1:
        t="\n".join(l for l in t.split("\n") if not l.startswith(f"const {name} ="))
open(p,"w").write(t); print("ok",i+1,j+1)
