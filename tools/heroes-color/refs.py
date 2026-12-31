from prop import *
P=packed();C=cast();ic=tone(Image.open(D+'pocket-icons.webp'))[324:436];ol=tone(Image.open(D+'pocket-oliver.webp'));c0=[C[k][0] for k in C if k[0]=='normal'][0]
F=lambda i:ol[0:96,i*104:i*104+104]
S={'n':P['normal','idle',0][0],'nc':c0,'nf':ic[:,0:112],'r':P['rapid','idle',0][0],'ra':P['rapid','anticipation',2][0],'rd':P['rapid','defeat',1][0],'rf':ic[:,112:224],'i':P['impact','idle',0][0],'ia':P['impact','anticipation',2][0],'id':P['impact','defeat',1][0],'is':P['impact','shoot',0][0],'if':ic[:,224:336],'np':P['normal','powerHold',12][0],'i1':P['impact','anticipation',1][0],'ip':P['impact','powerRelease',0][0],'ih':P['impact','hurt',0][0],'o':F(0),'od':F(13),'oa':F(7),'of':ol[192:272,0:112]}
def bgfill(t,l,k):
    L,n=label(t==1);e=set(L[0])|set(L[-1])|set(L[:,0])|set(L[:,-1]);e.discard(0);l[np.isin(L,list(e))]=M.index(k);return l
def ref(k):
    t=S[k];l=paint(t,REF[k])
    if k in('nf','rf','if'): l=bgfill(t,l,{'n':'bgv','r':'bgg','i':'bgr'}[k[0]])
    if k[0]=='n': l[(l==M.index('spot'))&(t<3)]=M.index('violet')
    if k=='nc':
        n=np.pad(t,1,constant_values=-1);near=np.zeros(t.shape,bool)
        for a,b in((0,1),(2,1),(1,0),(1,2)): near|=n[a:a+t.shape[0],b:b+t.shape[1]]<0
        l[near&(t==3)]=M.index('halo')
    return t,l
