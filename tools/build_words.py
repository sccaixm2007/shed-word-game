import itertools, json, collections
D='/tmp/claude-1000/s/447154089913/scratchpad/dl/'  # enable1.txt = dolph enable1, freq.txt = Norvig count_1w
alpha=set(w.strip() for w in open(D+'enable1.txt'))
two=set("am an as at be by do go he hi i it me my no of oh on or ox so to up us we ad ah ax ex if in is id".split())-{'i'}
words=[]
for line in open(D+'freq.txt'):
    w,c=line.split('\t'); 
    if len(words)>=45000: break
    words.append(w)
rank={w:i for i,w in enumerate(words)}
V=set()
for w in words:
    if w in alpha and 3<=len(w)<=7 and w.isalpha():
        if len(w)==3 and rank[w]>20000: continue
        V.add(w)
V|=two
V=sorted(V)
sig=lambda w:''.join(sorted(w))
bysig=collections.defaultdict(list)
for w in V: bysig[sig(w)].append(w)
from functools import lru_cache
@lru_cache(None)
def chains(s):  # number of signature-paths to len 2 ; s sorted sig
    if len(s)==2: return 1 if s in bysig else 0
    t=0
    for i in set(range(len(s))):
        pass
    seen=set()
    for i in range(len(s)):
        r=s[:i]+s[i+1:]
        if r in seen: continue
        seen.add(r)
        if r in bysig: t+=chains(r)
    return t
def perfect(start):
    # exists a path whose shed letters anagram into a valid word (len 5)
    res=set()
    def go(s,shed):
        if len(s)==2:
            if s in bysig and sig(shed) in bysig: res.add(1)
            return
        seen=set()
        for i in range(len(s)):
            r=s[:i]+s[i+1:]
            if r in seen or r not in bysig: continue
            seen.add(r); go(r,shed+s[i])
    go(sig(start),'')
    return bool(res)
starts=[]
for w in V:
    if len(w)==7 and rank.get(w,10**9)<12000:
        c=chains(sig(w))
        if c>=6 and perfect(w): starts.append(w)
print(len(V),len(starts))
byl=collections.defaultdict(list)
for w in V: byl[len(w)].append(w)
data={str(l):' '.join(v) for l,v in byl.items()}
open('game/vendor/words.min.js','w').write('window.SHED_WORDS='+json.dumps(data)+';window.SHED_STARTS='+json.dumps(starts)+';')
