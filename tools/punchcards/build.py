import os
d=os.path.dirname(os.path.abspath(__file__)); r=lambda f:open(os.path.join(d,f)).read()
s=r('page.html').replace('/*INTERP*/',r('interp.js')).replace('/*APP*/',r('app.js'))
open(os.path.join(d,'../../public/punchcards/index.html'),'w').write(s); print(len(s))
