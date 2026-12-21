from PIL import Image;import glob,sys
d=sys.argv[1];fs=sorted(glob.glob(d+'/t*.png'),key=lambda f:float(f.split('/t')[-1][:-4]));w=int(sys.argv[3]) if len(sys.argv)>3 else 270;h=w*16//9
ims=[Image.open(f).resize((w,h)) for f in fs];n=len(ims);cols=min(n,8);rows=(n+cols-1)//cols
M=Image.new('RGB',(w*cols,h*rows));[M.paste(im,((i%cols)*w,(i//cols)*h)) for i,im in enumerate(ims)];M.save(sys.argv[2])
