import re,json,base64,subprocess,os
M='/home/claude/my-class/';s=open(M+'2026/m2/ict/unit10/03/index.html').read()
rp=s[s.index('<script id="rp-view"'):];rp=rp[:rp.index('</script>')+9]
rp=re.sub(r'data-play="[^"]*"','data-play="무지개 연주회|건반을 눌러 노래를 완성해요"',rp);rp=re.sub(r'data-home="[^"]*"','data-home="../../"',rp)
a='var PLAY = /[?&]play=1(&|$)/.test(location.search)';assert a in rp;rp=rp.replace(a,'var PLAY = true')
fonts=''.join(re.findall(r'<link rel="preconnect"[^>]*>|<style>/\* (?:제목·단추|본문) 글꼴.*?</style>',s,re.S))
aud=s[s.index('let AC=null'):s.index('let DRUMBUS')].replace("  if(inst==='drum')return playDrum(i%4);\n",'')
aud+=s[s.index('let DRUMBUS'):s.index('function applause')]
aud+=re.search(r'^function applause.*$',s,re.M)[0]
svg=s[s.index('const SVG={'):s.index('const STAR=')]
cover='data:image/jpeg;base64,'+base64.b64encode(open('cover.jpg','rb').read()).decode()
j=open('main.js').read()
E='/home/claude/work/node_modules/@lobehub/fluent-emoji-3d/assets/'
em={}
for k in dict.fromkeys(re.findall(r"e:'([0-9a-f-]+)'",j)+['1f31f']):
    subprocess.run(['convert',E+k+'.webp','-resize','144x144','-quality','82','/tmp/e.webp'],check=True);em[k]='data:image/webp;base64,'+base64.b64encode(open('/tmp/e.webp','rb').read()).decode()
inst="const INST=[['piano','피아노'],['guitar','기타'],['violin','바이올린'],['ocarina','오카리나'],['harmonica','하모니카'],['glock','글로켄슈필'],['kalimba','칼림바']];"
js=f'const EM={json.dumps(em)};\nconst GL={open("/tmp/glyph.json").read() if os.path.exists("/tmp/glyph.json") else open("glyph.json").read()};\n{svg}{inst}\n{aud}\n{j}'
h=f'<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>무지개 연주회</title>\n<meta name="description" content="악보를 골라 건반으로 연주하는 음악 놀이예요. 최대 6명이 차례로 연주하고, 내 악보도 만들 수 있어요.">\n{rp}\n{fonts}\n'+open('page.html').read().replace('__COVER__',cover)+f'<script>\n/* 악보 기호: Bravura(OFL), 이모지: Fluent Emoji(MIT) */\n{js}</script>\n</body>\n</html>\n'
os.makedirs(M+'games/music',exist_ok=True);open(M+'games/music/index.html','w').write(h);print(len(h)//1024,'KB')
