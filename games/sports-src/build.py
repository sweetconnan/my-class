import re,subprocess,base64,os,sys,shutil
R='/home/claude/my-class/'
five=open(R+'games/music/index.html').read()
rp0=five[five.index('<script id="rp-view"'):];rp0=rp0[:rp0.index('</script>')+9]
fonts=''.join(re.findall(r'<link rel="preconnect"[^>]*>|<style>/\* (?:제목·단추|본문) 글꼴.*?</style>',five,re.S))
sv=lambda s:f'<svg viewBox="0 0 200 120" aria-hidden="true">{s}</svg>'
tx=lambda x,y,t,s=26,c='#17345a':f'<text x="{x}" y="{y}" text-anchor="middle" font-size="{s}" fill="{c}" style="font-family:var(--t)">{t}</text>'
goal='<path d="M30 100V22H170V100" fill="none" stroke="#17345a" stroke-width="6"/><path d="M36 28H164M36 46H164M36 64H164M36 82H164M56 25V100M78 25V100M100 25V100M122 25V100M144 25V100" stroke="#9db4cc" stroke-width="1.5"/>'
fb=lambda x,y,r=13:f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="#17345a" stroke-width="2.5"/><path d="M{x-5} {y-4}h10l3 7-8 6-8-6Z" fill="#17345a"/>'
dr=lambda x,y,c,k=1:f'<g transform="translate({x} {y}) scale({k})"><path d="M0-30C6-16 19-8 19 6a19 18 0 0 1-38 0C-19-8-6-16 0-30Z" fill="{c}" stroke="#17345a" stroke-width="2"/><path d="M-15-8Q0-2 15-8L18-3Q0 4-18-3Z" fill="#ffd23f"/><circle cx="-6" cy="7" r="2.4"/><circle cx="6" cy="7" r="2.4"/><path d="M-4 12Q0 17 4 12" fill="none" stroke="#5c1420" stroke-width="2"/></g>'
mk=lambda o,x:f'<g>{o}</g>'
base='<path d="M100 14L148 56 100 98 52 56Z" fill="#e7c39b" stroke="#17345a" stroke-width="2.5"/>'+''.join(f'<rect x="{x-8}" y="{y-8}" width="16" height="16" transform="rotate(45 {x} {y})" fill="{c}" stroke="#17345a" stroke-width="2"/>' for x,y,c in [(148,56,'#fff'),(100,14,'#fff'),(52,56,'#fff'),(100,98,'#ffd23f')])
tg=lambda x,y,r:''.join(f'<circle cx="{x}" cy="{y}" r="{r*k}" fill="{c}" stroke="#17345a" stroke-width="1"/>' for k,c in [(1,'#fff'),(.8,'#26303c'),(.6,'#2f9be0'),(.4,'#e8433f'),(.2,'#ffd93b')])
G={
'soccer':dict(t='운명의 승부차기',s='문지기를 속이고 골대로 뻥!',alt='축구장',how='경기 규칙',q='몇 번씩 찰까요?',
 games=[(3,'3번','짧게','세 번씩 차요.'),(5,'5번','진짜 승부차기','진짜 승부차기처럼 다섯 번씩 차요.'),(7,'7번','길게','일곱 번씩 차요.')],
 level=[('쉬움','한 번 누르기','쉬움이에요. 단추를 한 번만 눌러요.'),('보통','방향, 세기','보통이에요. 방향과 세기를 정해요.'),('어려움','방향, 높이, 세기','어려움이에요. 방향과 높이와 세기를 정해요.')],
 rules=[('번갈아 차기','한 번씩 돌아가며 차요.','한 번씩 돌아가며 공을 차요.',sv(dr(46,66,'#4aa8e8')+dr(100,66,'#ff8fb8')+dr(154,66,'#5cc97a')+'<path d="M52 104Q100 122 148 104" fill="none" stroke="#e5383b" stroke-width="4"/>')),
 ('골인','골대 안에 들어가면 한 골','공이 골대 안에 들어가면 한 골이에요.',sv(goal+fb(136,48)+tx(100,74,'○',44,'#1f9a4c'))),
 ('막히면 0점','문지기가 막거나 밖으로 나가면 0점','문지기가 막거나 골대 밖으로 나가면 점수가 없어요.',sv(goal+dr(100,72,'#a98bee')+fb(100,34)+tx(158,66,'✕',34,'#e5383b'))),
 ('서든데스','점수가 같으면 한 번씩 더!','점수가 같으면 이길 때까지 한 번씩 더 차요.',sv(tx(60,72,'3',48)+tx(100,68,':',40)+tx(140,72,'3',48)+tx(100,110,'한 번 더',22,'#e5383b')))]),
'baseball':dict(t='날려라, 홈런!',s='공을 끝까지 보고 힘껏 딱!',alt='야구장',how='경기 규칙',q='몇 회까지 할까요?',
 games=[(1,'1회','짧게','일 회만 해요.'),(2,'2회','알맞게','이 회까지 해요.'),(3,'3회','길게','삼 회까지 해요.')],
 level=[('쉬움','느린 공','쉬움이에요. 공이 천천히 와요.'),('보통','빠른 공도 와요','보통이에요. 빠른 공도 와요.'),('어려움','볼은 참기','어려움이에요. 빠지는 공은 치지 말고 참아요.')],
 rules=[('안타와 주자','치면 1루로 달려요. 집에 들어오면 1점','공을 치면 일루로 달려요. 한 바퀴를 돌아 집에 들어오면 일 점이에요.',sv(base+'<path d="M112 98L150 66" stroke="#e5383b" stroke-width="5" marker-end=""/>'+dr(30,98,'#4aa8e8',.7))),
 ('홈런','담장을 넘기면 모두 들어와요','담장을 넘기면 홈런이에요. 주자가 모두 집에 들어와요.',sv('<path d="M20 100Q90 -30 176 40" fill="none" stroke="#e5383b" stroke-width="4" stroke-dasharray="8 6"/><rect x="128" y="62" width="60" height="38" fill="#1b6a45"/><rect x="128" y="58" width="60" height="6" fill="#ffd23f"/><circle cx="176" cy="40" r="9" fill="#fff" stroke="#e5383b" stroke-width="3"/>')),
 ('스트라이크','세 번 놓치면 아웃','공을 세 번 놓치면 아웃이에요.',sv(''.join(f'<circle cx="{50+i*50}" cy="50" r="17" fill="#ffd23f" stroke="#17345a" stroke-width="3"/>' for i in range(3))+tx(100,106,'아웃',28,'#e5383b'))),
 ('아웃 세 개','차례가 끝나요','아웃이 세 개가 되면 차례가 끝나요. 다섯 번을 치면 다음 친구 차례예요.',sv(''.join(f'<circle cx="{50+i*50}" cy="50" r="17" fill="#e5383b" stroke="#17345a" stroke-width="3"/>' for i in range(3))+tx(100,106,'다음 친구',26)))]),
'archery':dict(t='텐! 텐! 텐!',s='숨을 고르고 노란 가운데로 슝!',alt='양궁장',how='점수 규칙',q='화살을 몇 발 쏠까요?',
 games=[(3,'3발','짧게','화살 세 발을 쏴요.'),(6,'6발','알맞게','화살 여섯 발을 쏴요.'),(9,'9발','길게','화살 아홉 발을 쏴요.')],
 level=[('쉬움','한 번 누르기','쉬움이에요. 단추를 한 번만 눌러요.'),('보통','좌우, 위아래','보통이에요. 좌우와 위아래를 정해요.'),('어려움','바람이 불어요','어려움이에요. 바람이 불면 바람 반대쪽을 노려요.')],
 rules=[('세 발씩','한 번에 화살 세 발을 쏴요','한 번에 화살 세 발을 쏴요.',sv(''.join(f'<path d="M24 {32+i*28}H160" stroke="#17345a" stroke-width="4"/><path d="M158 {24+i*28}l18 8-18 8Z" fill="#7b8b9b"/><path d="M20 {24+i*28}h16l8 8-8 8H20l6-8Z" fill="#e5383b"/>' for i in range(3)))),
 ('색깔 점수','가운데로 갈수록 점수가 커요','노란색은 구 점과 십 점, 빨간색은 칠 점과 팔 점, 파란색은 오 점과 육 점이에요.',sv(tg(62,60,54)+''.join(f'<rect x="130" y="{8+i*22}" width="18" height="18" rx="4" fill="{c}" stroke="#17345a"/><text x="154" y="{23+i*22}" font-size="15" fill="#17345a" style="font-family:var(--t)">{n}</text>' for i,(c,n) in enumerate([('#ffd93b','9·10'),('#e8433f','7·8'),('#2f9be0','5·6'),('#26303c','3·4'),('#fff','1·2')])))),
 ('바람','바람 반대쪽을 노려요','바람이 불면 화살이 밀려가요. 바람 반대쪽을 노려요.',sv(tg(130,62,46)+'<path d="M14 40H52M8 60H60M14 80H52" stroke="#2f93d6" stroke-width="6" stroke-linecap="round"/><path d="M58 48l18 12-18 12Z" fill="#2f93d6"/>')),
 ('슛오프','점수가 같으면 한 발 더!','점수가 같으면 한 발씩 쏴서 가운데에 더 가까운 친구가 이겨요.',sv(tg(100,58,50)+'<circle cx="104" cy="54" r="5" fill="#fff" stroke="#17345a" stroke-width="3"/>'+tx(172,112,'1등',22,'#e5383b')))])}
bp=open('/home/claude/work/bowl/src/page.html').read()
css=bp[bp.index('<style>'):bp.index('</style>')]+'''
/* 세 종목에서 더한 모양 */
[data-v=cover] header{visibility:hidden}[data-v=cover] #field{position:fixed;inset:0}[data-v=cover] #cover{background:none}
#cover::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#071f40e6,#071f40a6 34%,#0000 60%)}.cv-t h2{font-size:4.6em;margin:.12em 0 .45em}.cv-t p{font-size:1.75em}
.fr b.o{background:#1f9a4c;color:#fff}.fr b.z{background:#dfe6ee;color:#8a3a3c}.fr b.g{background:#ffd93b}.fr b.k{background:#26303c;color:#fff}td.o span{color:#1f9a4c;font-size:1.4em}td.z span{color:#c04a4d}
#card .fr{min-width:calc(var(--u)*5);width:auto}.fr.last{width:auto!important;min-width:calc(var(--u)*11)!important}.fr strong{font-size:1.4em}
#lamp{align-items:center}#lamp:empty{display:none!important}#lamp svg{height:calc(var(--u)*7.4)}#lamp .bso{display:grid;grid-template-columns:auto auto;gap:calc(var(--u)*.5) calc(var(--u)*.9);align-items:center;color:#fff;font:400 .92em var(--t)}#lamp .bso i{width:calc(var(--u)*1.9);height:calc(var(--u)*1.9)}#lamp i.g{background:#43d678}#lamp i.y{background:#ffd23f}#lamp i.r{background:#ff5b5e}.wd{color:#fff;font:400 1.15em var(--t)}
#replay{position:absolute;right:calc(var(--u)*2);top:calc(var(--u)*2);background:#e5383b;color:#fff;border-radius:99em;padding:.35em 1.1em;font:400 1.3em var(--t)}
#tb{overflow-x:auto}.portrait #cover::before{background:linear-gradient(#071f40f0,#071f4099 36%,#0000 58%)}.portrait .cv-t h2{font-size:3.6em}
'''
body=bp[bp.index('</style>'):]
def seg(a,rows,k): return ''.join(f'<button data-k="{r[0] if k else i}" data-say="{r[3] if k else r[2]}">{r[1] if k else r[0]}<small>{r[2] if k else r[1]}</small></button>' for i,r in enumerate(rows))
for g in (sys.argv[1:] or G):
    c=G[g]; b=body
    b=re.sub(r'<div id="cover">.*?</div></div>',f'<div id="cover"><div class="cv-t"><p>{c["s"]}</p><h2>{c["t"]}</h2><button id="startBtn" disabled>준비 중</button></div></div>',b,flags=re.S)
    b=re.sub(r'<span class="badge">.*?</span><h1>.*?</h1>',f'<h1>{c["t"]}</h1>',b).replace('점수 규칙',c['how']).replace('aria-label="볼링장"',f'aria-label="{c["alt"]}"').replace('>잔물결 교실<','>놀이터<')
    b=re.sub(r'<h2>몇 판을 할까요\?</h2><div class="seg" id="games">.*?</div>',f'<h2>{c["q"]}</h2><div class="seg" id="games">{seg(0,c["games"],1)}</div>',b,flags=re.S)
    b=re.sub(r'<div class="seg" id="level">.*?</div>',f'<div class="seg" id="level">{seg(0,c["level"],0)}</div>',b,flags=re.S)
    b=b.replace('<div id="big"','<div id="replay" hidden>느린 화면</div><div id="big"').replace('__RULES__',''.join(f'<button type="button" data-say="{s}">{q}<b>{a}</b><span>{d}</span></button>' for a,d,s,q in c['rules']))
    subprocess.run(['npx','esbuild',g+'.js','--bundle','--minify','--format=iife','--target=es2020','--charset=utf8','--loader:.webp=dataurl',f'--outfile=/tmp/{g}.js','--log-level=error'],check=True)
    js=open(f'/tmp/{g}.js').read().replace('</script','<\\/script')
    rp=re.sub(r'data-play="[^"]*"',f'data-play="{c["t"]}|{c["s"]}"',rp0)
    h=f'<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>{c["t"]}</title>\n<meta name="description" content="{c["s"]} 물방울 친구와 최대 6명이 함께하는 입체 스포츠 놀이예요.">\n{rp}{fonts}\n{css}{b}<script>\n/* three.js(MIT). 고칠 수 있는 원본은 games/sports-src 폴더에 있어요. */\n{js}</script>\n</body>\n</html>\n'
    os.makedirs(R+'games/'+g,exist_ok=True); open(R+f'games/{g}/index.html','w').write(h); print(g,len(h)//1024,'KB')
