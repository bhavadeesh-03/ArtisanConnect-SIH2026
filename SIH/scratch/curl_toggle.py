import urllib.request
url = 'http://localhost:5500/SIHLOGINPAGE/new_login.html'
req = urllib.request.urlopen(url)
html = req.read().decode('utf-8')
lines = html.split('\n')
for i in range(1080, 1095):
    if i < len(lines):
        print(f'{i+1}: {repr(lines[i])}')
