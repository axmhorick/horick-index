import numpy as np,base64,warnings; warnings.filterwarnings('ignore')
from sklearn.neural_network import MLPClassifier
L=lambda n:(np.fromfile(n+'.x','uint8').reshape(-1,280).astype('float32')/255,np.fromfile(n+'.y','uint8'))
A,B=L('a'),L('b'); X=np.vstack([A[0],B[0]]); y=np.hstack([A[1],B[1]]); Xt,yt=L('t'); print(X.shape,np.bincount(y))
m=MLPClassifier((72,),alpha=3e-3,batch_size=256,learning_rate_init=1.5e-3,max_iter=14,early_stopping=False,random_state=0).fit(X,y)
print('train',m.score(X,y),'held-out fonts',m.score(Xt,yt))
P=[m.coefs_[0],m.intercepts_[0],m.coefs_[1],m.intercepts_[1]]; s=[np.abs(p).max()/127 for p in P]
b=np.array(s,'<f4').tobytes()+b''.join(np.clip(np.round(p/k),-127,127).astype('int8').tobytes() for p,k in zip(P,s)); open('w.b64','w').write(base64.b64encode(b).decode()); print(len(b))
