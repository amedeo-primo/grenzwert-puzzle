import glob,os
s=open('/home/claude/puzzle/app.js').read()
main_call='\nmain();'
assert s.rstrip().endswith('main();')
core=s.rstrip()[:-len('main();')]
themes=''.join(open(f).read()+'\n' for f in sorted(glob.glob('/home/claude/puzzle/themes/*.js')))
js=core+'\n/* ======== Themen (themes/*.js) ======== */\n'+themes+'\nmain();\n'
t=open('/home/claude/puzzle/template.html').read()
i=t.rindex('<script>\n');j=t.rindex('</script>');t=t[:i]+'<script>\n'+js+'\n'+t[j:]
open('/home/claude/puzzle/template.html','w').write(t)
ph='const CONFIG={{CONFIG}}; /* wird von build.py eingesetzt (öffentlicher anon-Schlüssel) */'
cfg='const CONFIG={"url":"https://hpbidfxyzmbmfujwkefv.supabase.co","anon":"sb_publishable_atA46H_tgkEPMDZrxc6hbw_cWAFxfm5"}; /* öffentlicher Schlüssel (publishable), nur Realtime-Broadcast */'
assert ph in t
open('/home/claude/grenzwert-puzzle/index.html','w').write(t.replace(ph,cfg))
open('/tmp/demo/index.html','w').write(t.replace(ph,'const CONFIG={"url":"","anon":""};'))
open('/tmp/full.js','w').write(js)
print('built')
