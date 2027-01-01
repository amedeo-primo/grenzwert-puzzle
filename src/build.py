"""Setzt src/app.js und src/themes/*.js ins Layout und schreibt index.html (Aufruf: python3 src/build.py [demo.html])."""
import glob,os,sys
D=os.path.dirname(os.path.abspath(__file__))
rd=lambda *p:open(os.path.join(D,*p),encoding='utf-8').read()
s=rd('app.js');assert s.rstrip().endswith('main();')
core=s.rstrip()[:-len('main();')]
themes=''.join(open(f,encoding='utf-8').read()+'\n' for f in sorted(glob.glob(os.path.join(D,'themes','*.js'))))
js=core+'\n/* ======== Themen (themes/*.js) ======== */\n'+themes+'\nmain();\n'
t=rd('template.html')
i=t.rindex('<script>\n');j=t.rindex('</script>');t=t[:i]+'<script>\n'+js+'\n'+t[j:]
open(os.path.join(D,'template.html'),'w',encoding='utf-8').write(t)
ph='const CONFIG={{CONFIG}}; /* wird von build.py eingesetzt (öffentlicher anon-Schlüssel) */'
cfg='const CONFIG={"url":"https://hpbidfxyzmbmfujwkefv.supabase.co","anon":"sb_publishable_atA46H_tgkEPMDZrxc6hbw_cWAFxfm5"}; /* öffentlicher Schlüssel (publishable), nur Realtime-Broadcast */'
assert ph in t
open(os.path.join(D,'..','index.html'),'w',encoding='utf-8').write(t.replace(ph,cfg))
if len(sys.argv)>1:open(sys.argv[1],'w',encoding='utf-8').write(t.replace(ph,'const CONFIG={"url":"","anon":""};'))
print('built')
