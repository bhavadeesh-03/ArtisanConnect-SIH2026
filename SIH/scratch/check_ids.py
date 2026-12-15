import re
with open(r'c:\Users\SRI PAVANI\Desktop\VASANTH_SIH\SIH\SIHLOGINPAGE\new_login.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if 'id=' in line and 'Form' in line:
        print(f'{i+1}: {line.strip()}')
