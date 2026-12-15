import re
with open(r'c:\Users\SRI PAVANI\Desktop\VASANTH_SIH\SIH\SIHLOGINPAGE\new_login.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()
for i, line in enumerate(lines):
    matches = re.findall(r'getElementById\([\'\"](.*?)[\'\"]\)', line)
    for match in matches:
        print(f'{i+1}: {match}')
