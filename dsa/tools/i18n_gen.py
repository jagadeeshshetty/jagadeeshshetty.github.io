# Usage: python3 tools/i18n_gen.py <parsed-dir>   (writes js/i18n/<code>.js)
# Write dsa/js/i18n/<code>.js from the parsed reference dictionaries, keeping the keys our sources use.
import json,glob,os,re,html
import sys
D=sys.argv[1].rstrip('/')+'/'  # the parsed <code>.json dictionaries
APP=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')+'/'
src=''.join(open(f).read() for f in glob.glob(APP+'js/**/*.js',recursive=True) if '/i18n/' not in f)+open(APP+'index.html').read()
def used(k):
    if '{' in k: return True
    for v in (k, k.replace("'","\\'"), k.replace('"','\\"'), html.escape(k,quote=False), k.replace('\\','\\\\')):
        if v in src: return True
    return False
os.makedirs(APP+'js/i18n',exist_ok=True)
tot={}
for f in sorted(glob.glob(D+'*.json')):
    code=os.path.basename(f)[:-5]
    d=json.load(open(f)); keep={k:v for k,v in d.items() if v!=k}
    open(APP+f'js/i18n/{code}.js','w').write(f"/* {code}: English → translation. Generated from the reference's dictionaries; see PROGRESS.md. */\nI18N.add('{code}', "+json.dumps(keep,ensure_ascii=False,indent=0,sort_keys=True)+");\n")
    tot[code]=(len(d),len(keep))
print(tot)
