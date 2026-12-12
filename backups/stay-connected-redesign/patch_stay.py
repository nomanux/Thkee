import sys, shutil, os
path = sys.argv[1]
src = open(path).read()
if 'from "./components/StayConnected"' in src:
    print("already patched"); sys.exit(0)
start_marker = '      <div className="bg-gradient-to-b content-stretch flex flex-col from-ai-950'
a = src.index(start_marker)
tail = "\n    </div>\n  );\n}"
b = src.index(tail, a)
src = src[:a] + "      <StayConnected form={<Newsletter />} />" + src[b:]
anchor = 'import Footer from "./components/SiteFooter";'
src = src.replace(anchor, anchor + '\nimport StayConnected from "./components/StayConnected";', 1)
# the form now sits on a light card, so its messages need dark text
src = src.replace('text-sm text-red-300', 'text-sm text-red-600').replace('text-sm text-green-300', 'text-sm text-green-700')
open(path, "w").write(src)
print("patched")
