import re,subprocess,base64,os,shutil,sys
R='/home/claude/my-class/2026/m2/ict/'; OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/work/vault_test/'
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2020','--charset=utf8','--loader:.jpg=dataurl','--loader:.webp=dataurl','--outfile=/tmp/vault.js','--log-level=error'],check=True)
js=open('/tmp/vault.js').read().replace('</script','<\\/script')
five=open(R+'unit10/05/index.html').read()
rp=five[five.index('<script id="rp-view"'):five.index('<link rel="preconnect"')].replace('#2026-m2-u10','#2026-m2-u8'); assert '#2026-m2-u8' in rp
rp=re.sub(r'data-play="[^"]*"','data-play="금고를 지켜라!|수상한 부탁은 막고 내 정보를 지켜요"',rp)
fonts=''.join(re.findall(r'<link rel="preconnect"[^>]*>|<style>/\* (?:제목·단추|본문) 글꼴.*?</style>',five,re.S))
C='src/cover.jpg' if os.path.exists('src/cover.jpg') else '/home/claude/work/covers/m2_ict_unit8_05.jpg'
page=open('src/page.html').read().replace('__COVER__','data:image/jpeg;base64,'+base64.b64encode(open(C,'rb').read()).decode())
d='중학교 정보통신활용 수업용 게임이에요. 손님의 부탁을 듣고 내 정보가 든 금고를 열지 막을지 골라요. 최대 6명, 한 단추로도 할 수 있어요.'
html=f'<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>개인 정보 보호 실천하기</title>\n<meta name="description" content="{d}">\n{rp}{fonts}\n{page}<script>\n/* three.js(MIT). 고칠 수 있는 원본은 src 폴더에 있어요. */\n{js}</script>\n</body>\n</html>\n'
os.makedirs(OUT,exist_ok=True); open(OUT+'index.html','w').write(html); print(len(html)//1024,'KB')
