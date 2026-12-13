from PIL import Image, ImageFilter,ImageEnhance
path='../'
def convert(s,size):
 im=Image.open(s+'.png').convert('RGBA').resize((size,size),Image.Resampling.LANCZOS)
 a=im.getchannel('A')
 im=im.convert('RGB').filter(ImageFilter.MedianFilter(size=3)).filter(ImageFilter.GaussianBlur(0.8)).filter(ImageFilter.UnsharpMask(2,110,4))
 im=ImageEnhance.Color(im).enhance(1.44)
 im=ImageEnhance.Contrast(im).enhance(1.08)
 im.putalpha(a)
 return im
sheet=Image.new('RGBA',(256*5,256*4))
names=['d'+str(v) for v in (0,24,47,68,90,115,135,150,165,180)]+['p'+str(v) for v in range(120,241,15)]
for i,s in enumerate(names):
 sheet.paste(convert(s,256),(i%5*256,i//5*256))
sheet.save(path+'ducks.webp',quality=86,method=6)
convert('hero',900).save(path+'hero.webp',quality=96,method=6)
