import urllib.request
url = 'http://localhost:5500/SIHLOGINPAGE/new_login.html'
req = urllib.request.urlopen(url)
html = req.read().decode('utf-8')
lines = html.split('\n')
print('Total lines:', len(lines))
for i in range(1160, 1180):
    if i < len(lines):
        print(f'{i+1}: {repr(lines[i])}')
