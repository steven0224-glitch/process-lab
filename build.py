from pathlib import Path
import sys
root=Path(__file__).parent
page=(root/'index.html').read_text()
for name in ('lab.css','study.css','landing.css','models.js','hardware.js','rigs-lab.js','rigs-plant.js','fields.js','tracer.js','advection.js','transfer.js','flow.js','lessons.js','practice.js','exercise.js','worked.js','glossary.js','benchmarks.js','plates.js','distill.js','landing.js','motion.js','chart.js','study.js','lab.js'):
    css=name.endswith('.css')
    needle=f'<link rel="stylesheet" href="{name}">' if css else f'<script src="{name}"></script>'
    tag='style' if css else 'script'
    assert page.count(needle)==1
    page=page.replace(needle,f'<{tag}>\n{(root/name).read_text()}\n</{tag}>')
Path(sys.argv[1] if len(sys.argv)>1 else 'ProcessLab.html').write_text(page)
