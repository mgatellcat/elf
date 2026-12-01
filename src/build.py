import json, os
B = os.path.dirname(os.path.abspath(__file__))
r = lambda f: open(os.path.join(B, f), encoding='utf-8').read()
def js(name, obj): return 'const %s = %s;\n' % (name, json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
assets = js('DATA', json.load(open(os.path.join(B,'data.json')))) + js('PICTO', json.load(open(os.path.join(B,'picto.json')))) + js('ELF', json.load(open(os.path.join(B,'elf_ink.json')))) + js('GIRLIMG', json.load(open(os.path.join(B,'girls.json')))) + js('VOICE', json.load(open(os.path.join(B,'voice.json'))))
html = r('head.html') + r('body.html') + r('jspdf.html') + '\n<script>\n' + assets + '</script>\n<script>\n' + r('app1.js') + '\n' + r('app2.js') + '\n</script>\n'

sk = '<!doctype html><html lang="ca"><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
open(os.path.join(B, '..', 'index.html'), 'w', encoding='utf-8').write(sk + html + '</body></html>')
print(len(html.encode())//1024, 'KB')
