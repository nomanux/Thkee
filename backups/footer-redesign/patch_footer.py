import sys, re, shutil, os
path = sys.argv[1]
src = open(path).read()
if 'from "./components/SiteFooter"' in src:
    print("already patched"); sys.exit(0)
a = src.index("function SiteFooter() {")
b = src.index("function LandingPage() {")
old = src[a:b]
start_marker = '<div className="content-stretch flex gap-1.25 items-start relative shrink-0">'
end_marker = '<div className="grid-cols-content grid-rows-content inline-grid leading-0 place-items-start relative shrink-0">\n            <div className="wrap-break-word col-1'
i = old.index(start_marker)
j = old.index(end_marker)
payments = old[i:j].rstrip()
new = '''function FooterPayments() {
  return (
    ''' + payments + '''
  );
}

function SiteFooter() {
  const { setOverlay } = useApp();
  return <Footer language={<FooterLanguage />} payments={<FooterPayments />} onInfo={(page) => setOverlay({ type: "info", page })} onTeach={() => setOverlay({ type: "instructor" })} onFaq={() => scrollToId("faq")} />;
}

'''
src = src[:a] + new + src[b:]
# add import after the InstructorOnboardingPage import line
anchor = 'import InstructorOnboardingPage from "./components/InstructorOnboardingPage";'
src = src.replace(anchor, anchor + '\nimport Footer from "./components/SiteFooter";', 1)
shutil.copy(path, path + ".footer.bak") if not os.path.exists(path + ".footer.bak") else None
open(path, "w").write(src)
print("patched")
