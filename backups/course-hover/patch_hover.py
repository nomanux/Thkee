import sys, os
d = sys.argv[1]  # the src/components folder

def wrap(path, fn, old_cls, new_cls):
    src = open(path).read()
    f = src.index(f"function {fn}(")
    r = src.index("\n  return (\n", f)
    e = src.index("\n  );\n}", r)
    body = src[r + len("\n  return (\n"):e]
    body = body.replace(old_cls, new_cls, 1)
    body = "\n".join(("  " + l if l.strip() else l) for l in body.split("\n"))
    new = "\n  return (\n    <CourseHover course={course}>\n" + body + "\n    </CourseHover>"
    src = src[:r] + new + src[e:]
    if "import CourseHover" not in src:
        i = src.index("\n", src.index("import "))
        src = src[:i] + '\nimport CourseHover from "./CourseHover";' + src[i:]
    open(path, "w").write(src)

wrap(os.path.join(d, "PopularCourses.tsx"), "CourseTile", 'className="group flex flex-col', 'className="group flex h-full flex-col')
wrap(os.path.join(d, "SearchPage.tsx"), "ResultCard", 'className="group flex w-full flex-col', 'className="group flex h-full w-full flex-col')
wrap(os.path.join(d, "Overlays.tsx"), "CourseCard", 'className="group flex flex-col', 'className="group flex h-full flex-col')
print("patched")
