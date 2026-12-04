# Usage: python3 tools/i18n_parse.py <chunks-dir> <out-dir>
# Pull "english": `translation` pairs out of the reference's i18n chunks, as text (never executed).
import re,json,sys,glob,os
import sys
REF=sys.argv[1].rstrip('/')+'/'  # folder holding the reference's i18n-<code>-*.js chunks, saved as .json
OUT=sys.argv[2].rstrip('/')+'/'
ESC={'n':'\n','t':'\t','r':'\r','b':'\b','f':'\f','v':'\v','0':'\0'}
def lit(s,i):
    q=s[i]; i+=1; out=[]
    while True:
        c=s[i]
        if c=='\\':
            n=s[i+1]
            if n=='u':
                if s[i+2]=='{': j=s.index('}',i); out.append(chr(int(s[i+3:j],16))); i=j+1; continue
                out.append(chr(int(s[i+2:i+6],16))); i+=6; continue
            if n=='x': out.append(chr(int(s[i+2:i+4],16))); i+=4; continue
            if n=='\n': i+=2; continue
            out.append(ESC.get(n,n)); i+=2; continue
        if q=='`' and c=='$' and s[i+1]=='{': raise ValueError('interp')
        if c==q: return ''.join(out),i+1
        out.append(c); i+=1
def tokens(s):
    i=0;n=len(s)
    while i<n:
        c=s[i]
        if c in '"\'`':
            try: v,j=lit(s,i); yield ('s',v); i=j; continue
            except ValueError: 
                # skip template with interpolation crudely
                j=s.index('`',i+1)
                while s[j-1]=='\\': j=s.index('`',j+1)
                yield ('x',None); i=j+1; continue
        if c.isalpha() or c in '_$':
            j=i
            while j<n and (s[j].isalnum() or s[j] in '_$'): j+=1
            yield ('i',s[i:j]); i=j; continue
        if c.isspace(): i+=1; continue
        yield ('p',c); i+=1
def pairs(s):
    t=list(tokens(s)); out=[]; var={}
    for k in range(1,len(t)-2):
        if t[k][0]=='i' and t[k+1]==('p','=') and t[k+2][0]=='s' and (t[k-1][0]=='p' and t[k-1][1] in ',;' or t[k-1] in (('i','var'),('i','let'),('i','const'))):
            var[t[k][1]]=t[k+2][1]
    for k in range(1,len(t)-2):
        if t[k+2][0]=='i' and t[k+2][1] in var: t[k+2]=('s',var[t[k+2][1]])
        if t[k-1][0]=='p' and t[k-1][1] in '{,' and t[k][0] in 'si' and t[k+1]==('p',':') and t[k+2][0]=='s':
            if k+3<len(t) and t[k+3][0]=='p' and t[k+3][1] in ',}':
                out.append((t[k][1],t[k+2][1]))
    return out
langs='ar de el es fr he hi id it ja ko nl pl pt ru tr uk vi zh-Hans zh-Hant'.split()
stats={}
for L in langs:
    d={}
    for f in glob.glob(REF+f'i18n-{L}-*.json'):
        b=os.path.basename(f)[:-5]
        if re.fullmatch(rf'i18n-{re.escape(L)}(-later)?-.{{8}}',b) is None: continue
        for k,v in pairs(open(f).read()):
            d.setdefault(k,v)
    json.dump(d,open(OUT+f'{L}.json','w'),ensure_ascii=False)
    stats[L]=len(d)
print(stats)
