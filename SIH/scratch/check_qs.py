import re
with open(r'c:\Users\SRI PAVANI\Desktop\VASANTH_SIH\SIH\SIHLOGINPAGE\new_login.html', 'r', encoding='utf-8') as f:
    html = f.read()

matches = re.findall(r'querySelector\([\'\"](.*?)[\'\"]\)', html)
print('querySelector args:', matches)
