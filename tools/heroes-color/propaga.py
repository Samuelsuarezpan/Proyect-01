from refs import *;from multiprocessing import Pool;import pickle
rs={'normal':['n','np'],'rapid':['r','ra','rd'],'impact':['i','ia','id','is','i1','ip','ih']}
def job(a):
    key,t,refs,kw=a;return key,t,prop(t,refs,**kw)
def tasks():
    J=[];RR={k:ref(k) for k in S}
    for k,(t,x,y) in P.items():
        J.append((('p',)+k,t,[RR[q] for q in rs[k[0]]],dict(S=8 if k[0]=='normal' else 9,lam=.008 if k[0]=='normal' else .012)))
    for k,(t,x,y) in C.items():
        if k[0]=='normal': J.append((('c',)+k,t,[RR['nc']],dict(S=6,n=7)))
    for i in range(14): J.append((('o',0,i),F(i),[RR[q] for q in ('o','oa','od')],dict(S=6,n=9,lam=.03,fixed=True)))
    return J,RR
if __name__=='__main__':
    J,RR=tasks();seen={};U=[]
    for j in J:
        h=(j[0][0:2],j[1].shape,j[1].tobytes())
        if h not in seen: seen[h]=j[0];U.append(j)
    with Pool(4) as p: O={k:(t,l) for k,t,l in p.imap_unordered(job,U,4)}
    out={j[0]:(j[1],O[seen[(j[0][0:2],j[1].shape,j[1].tobytes())]][1]) for j in J}
    from scipy.ndimage import binary_dilation as dil
    RR={q:ref(q)[1] for q in ('o','oa')}
    for i in range(13):
        t,l=out['o',0,i];l=l.copy()
        for m,d in (('ochre',2),('gold',4)):
            ok=dil((RR['o']==M.index(m))|(RR['oa']==M.index(m)),iterations=d);l[(l==M.index(m))&~ok]=M.index('skin')
        out['o',0,i]=(t,l)
    # la mano y el bastón del Mago suben y bajan por su cuenta
    n=P['normal','idle',0][0];hand=n[46:60,68:79]
    for q in [q for q in out if q[0]=='p' and q[1]=='normal']:
        t,l=out[q];l=l.copy();best=(9e9,0,0)
        for y in range(38,64):
            for x in range(66,72):
                c=np.abs(t[y:y+14,x:x+11]-hand).sum()
                if c<best[0]: best=(c,y,x)
        _,y,x=best;I=M.index;Y,X=np.mgrid[0:t.shape[0],0:t.shape[1]]
        l[(l==I('skin'))&(X>62)]=I('wood');l[y:y+14,x:x+11][t[y:y+14,x:x+11]>0]=I('skin')
        l[(X>69)&(Y>y+15)&(t>0)&np.isin(l,[I('indigo'),I('wood'),I('skin'),I('gold')])&(Y<t.shape[0]-9)]=I('white')
        out[q]=(t,l)
    # segunda pasada: los pequeños salen de su pose grande, a escala
    for i in range(14):
        t=ol[96:192,i*104:i*104+104];out[('o',1,i)]=(t,prop(t,[out[('o',0,i)]],S=2,n=3,scale=True,lam=.02))
    for i in (0,1):
        q=('p','rapid','powerRelease',i);t=out[q][0];out[q]=(t,prop(t,[out['p','rapid','shoot',0],out['p','rapid','shoot',1]],S=9,lam=.012))
    big={k[1:]:v for k,v in out.items() if k[0]=='p'}
    pick={'rapid':[('rapid','idle',0),('rapid','idle',1),('rapid','idle',2),('rapid','anticipation',2),('rapid','shoot',0),('rapid','shoot',2)],'impact':[('impact','idle',0),('impact','idle',1),('impact','idle',2),('impact','anticipation',1),('impact','shoot',0),('impact','shoot',2)]}
    for h in pick:
        ks=[k for k in C if k[0]==h]
        for i,k in enumerate(ks): t=C[k][0];out[('c',)+k]=(t,prop(t,[big[pick[h][i]]],S=2,n=3,scale=True,lam=.02))
    pickle.dump(out,open('out.pkl','wb'));print(len(out),len(U))
