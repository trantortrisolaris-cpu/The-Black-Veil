import sys,cv2,numpy as np
o,cols,*F=sys.argv[1:]; cols=int(cols); w,h=(520,390); A=[]
for f in F:
    i=cv2.imread(f); 
    if i is None: i=np.zeros((h,w,3),np.uint8)
    q=min(w/i.shape[1],h/i.shape[0]); i=cv2.resize(i,None,fx=q,fy=q,interpolation=cv2.INTER_AREA); c=np.zeros((h,w,3),np.uint8); c[:i.shape[0],:i.shape[1]]=i; cv2.putText(c,f.split('/')[-1][:-5],(6,h-8),0,.5,(255,255,255),1,cv2.LINE_AA); A.append(c)
while len(A)%cols: A.append(np.zeros((h,w,3),np.uint8))
cv2.imwrite(o,np.vstack([np.hstack(A[i:i+cols]) for i in range(0,len(A),cols)]))
