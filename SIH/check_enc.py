import chardet
with open('artisan.html', 'rb') as f:
    print(chardet.detect(f.read(1000)))
