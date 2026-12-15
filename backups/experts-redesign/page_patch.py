import sys
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
if 'ExpertStories' not in s:
    s=s.replace('import SectionHeading from "./SectionHeading";','import SectionHeading from "./SectionHeading";\nimport ExpertStories from "./ExpertStories";')
    old='      {/* Join as an expert */}'
    assert old in s
    s=s.replace(old,'      <ExpertStories onPickTopic={(t) => (pickTopic(t), toResults())} />\n\n'+old)
open(p,'w',encoding='utf-8').write(s)
