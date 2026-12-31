from base import *;from mats import *
from scipy.ndimage import uniform_filter,label
def paint(t,ref):
    d,L=ref;i=Image.new('L',(t.shape[1],t.shape[0]),M.index(d));g=ImageDraw.Draw(i)
    for m,p in L: g.polygon(p,fill=M.index(m))
    return np.array(i)
PAL=np.array([[[int(c[i:i+2],16) for i in (1,3,5)] for c in R[m]] for m in M])
def color(t,l,bg=(120,100,130)):
    o=PAL[l,np.maximum(t,0)].astype('uint8');a=np.where(t<0,0,255).astype('uint8');return np.dstack([o,a])
def bbox(t):
    y,x=np.where(t>=0);return y.min(),y.max()+1,x.min(),x.max()+1
def fit(t,rt,rl):
    """ref escalada a la caja de t"""
    a,b,c,d=bbox(rt);A,B,C,E=bbox(t);ys=(np.arange(B-A)+.5)*(b-a)/(B-A)+a;xs=(np.arange(E-C)+.5)*(d-c)/(E-C)+c
    T=np.full(t.shape,-1);L=np.zeros(t.shape,int);T[A:B,C:E]=rt[ys.astype(int)][:,xs.astype(int)];L[A:B,C:E]=rl[ys.astype(int)][:,xs.astype(int)];return T,L
def prop(t,refs,S=8,n=7,lam=.006,scale=False,fixed=False):
    H,W=t.shape;P=S+n;best=np.full((H,W),9e9);out=np.zeros((H,W),int);T=np.pad(t,P,constant_values=-1).astype(float)
    for rt,rl in refs:
        if scale: rt,rl=fit(t,rt,rl);oy=ox=0
        else:
            # alineado por los pies y el centro de la caja
            a,b,c,d=bbox(rt);A,B,C,E=bbox(t);oy,ox=(0,0) if fixed else (B-b,round((C+E-c-d)/2))
        for dy in range(-S,S+1):
            for dx in range(-S,S+1):
                Y=np.arange(-P,H+P)-oy-dy;X=np.arange(-P,W+P)-ox-dx;oky=(Y>=0)&(Y<rt.shape[0]);okx=(X>=0)&(X<rt.shape[1])
                r=np.full((H+2*P,W+2*P),-1.);r[np.ix_(oky,okx)]=rt[Y[oky]][:,X[okx]];l=np.zeros(r.shape,int);l[np.ix_(oky,okx)]=rl[Y[oky]][:,X[okx]]
                e=np.minimum(np.abs(T-r),2)+ .6*((T<=0)!=(r<=0));c=.6*uniform_filter(e,n)+.4*uniform_filter(e,3)+.12*e+lam*np.hypot(dy,dx);c[r<0]+=5
                c=c[P:P+H,P:P+W];m=c<best;best[m]=c[m];out[m]=l[P:P+H,P:P+W][m]
    # votación local entre puntos visibles
    vis=t>0
    for _ in range(1):
        ids=np.unique(out);v=np.array([uniform_filter(((out==k)&vis).astype(float),3) for k in ids]);own=np.array([(out==k)*.25 for k in ids]);out=ids[(v+own).argmax(0)]
    return out
