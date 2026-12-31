import re,subprocess,base64,sys
R='/home/claude/my-class/2026/m2/ict/unit10/'
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2020','--charset=utf8','--loader:.jpg=dataurl','--loader:.webp=dataurl','--outfile=/tmp/bowl.js','--log-level=error'],check=True)
js=open('/tmp/bowl.js').read().replace('</script','<\\/script')
five=open(R+'05/index.html').read()
rp=re.search(r'<script id="rp-view".*?</script>',five[:five.index('<link rel="preconnect"')],re.S)
rp=five[five.index('<script id="rp-view"'):five.index('<link rel="preconnect"')]
rp=re.sub(r'data-play="[^"]*"','data-play="물방울 볼링장|진짜 규칙으로 하는 볼링"',rp)
fonts=''.join(re.findall(r'<link rel="preconnect"[^>]*>|<style>/\* (?:제목·단추|본문) 글꼴.*?</style>',five,re.S))
cover=re.search(r'<div id="cover"><img src="(data:image/jpeg;base64,[^"]+)"',five)[1]
pin=lambda x,y,s=1,down=0:f'<g transform="translate({x} {y}) rotate({down}) scale({s})"><path d="M-5-46C-8-36-3-30-4-24-6-14-11-10-9 2-8 10-5 14-4 16H4C5 14 8 10 9 2 11-10 6-14 4-24 3-30 8-36 5-46 3-52-3-52-5-46Z" fill="#fff" stroke="#17345a" stroke-width="2"/><path d="M-4.500-27H4.500M-4.800-22H4.800" stroke="#e5383b" stroke-width="2.500"/></g>'
ball=lambda x,y,c='#1f78c1',r=17:f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="#17345a" stroke-width="2"/><g fill="#17345a"><circle cx="{x-3}" cy="{y-7}" r="2"/><circle cx="{x+4}" cy="{y-7}" r="2"/><circle cx="{x+1}" cy="{y-1}" r="2"/></g>'
bx=lambda x,y,t,c,f='#fff':f'<rect x="{x}" y="{y}" width="34" height="34" rx="7" fill="{c}" stroke="#17345a" stroke-width="2"/><text x="{x+17}" y="{y+26}" text-anchor="middle" font-size="25" fill="{f}" style="font-family:var(--t)">{t}</text>'
sv=lambda s:f'<svg viewBox="0 0 200 120" aria-hidden="true">{s}</svg>'
cards=[('한 판에 두 번','공을 두 번까지 굴려요.','한 판에 공을 두 번까지 굴려요. 쓰러뜨린 핀만큼 점수를 받아요.',sv(ball(55,70)+ball(125,70,'#1f78c1')+'<text x="55" y="112" text-anchor="middle" font-size="22" fill="#17345a">1</text><text x="125" y="112" text-anchor="middle" font-size="22" fill="#17345a">2</text>'+pin(172,66,.9))),
('스트라이크','한 번에 모두! 두 번 더 받아요.','첫 번째 공으로 열 개를 모두 쓰러뜨리면 스트라이크예요. 십 점에, 다음 두 번 굴린 점수를 더 받아요.',sv(bx(10,40,'X','#e5383b')+'<text x="66" y="67" text-anchor="middle" font-size="28" fill="#17345a">+</text>'+ball(108,57)+ball(160,57))),
('스페어','두 번에 모두! 한 번 더 받아요.','두 번 만에 열 개를 모두 쓰러뜨리면 스페어예요. 십 점에, 다음 한 번 굴린 점수를 더 받아요.',sv(bx(30,40,'/','#1f78c1')+'<text x="90" y="67" text-anchor="middle" font-size="28" fill="#17345a">+</text>'+ball(136,57))),
('마지막 판','모두 쓰러뜨리면 더 굴려요.','마지막 판에서 스트라이크나 스페어를 하면 공을 세 번까지 굴려요.',sv(ball(40,60)+ball(100,60)+ball(160,60,'#e5383b')+'<text x="160" y="108" text-anchor="middle" font-size="20" fill="#e5383b" style="font-family:var(--t)">한 번 더</text>'))]
rules=''.join(f'<button type="button" data-say="{s}">{g}<b>{a}</b><span>{b}</span></button>' for a,b,s,g in cards)
page=open('src/page.html').read().replace('__COVER__',cover).replace('__RULES__',rules)
desc='중학교 정보통신활용 수업용 볼링 게임이에요. 물방울 친구가 볼링공을 굴리고, 스트라이크와 스페어 같은 진짜 볼링 규칙으로 점수를 계산해요. 최대 6명, 단추 하나로도 할 수 있어요.'
html=f'<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>디지털로 즐기는 스포츠 체험하기 (앱 2: 볼링)</title>\n<meta name="description" content="{desc}">\n{rp}{fonts}\n{page}<script>\n/* three.js(MIT), Rapier(Apache-2.0). 고칠 수 있는 원본은 src 폴더에 있어요. */\n{js}</script>\n</body>\n</html>\n'
import os,shutil
D=R+'05-2/'; os.makedirs(D+'src',exist_ok=True); open(D+'index.html','w').write(html)
for f in ['main.js','scene.js','phys.js','rules.js','page.html','sea.jpg','pen.webp']: shutil.copy('src/'+f,D+'src/'+f)
shutil.copy('build.py',D+'src/build.py'); print(len(html)//1024,'KB')
