import re
with open(r'c:\Users\SRI PAVANI\Desktop\VASANTH_SIH\SIH\SIHLOGINPAGE\new_login.html', 'r', encoding='utf-8') as f:
    html = f.read()

matches = re.findall(r'getElementById\([\'\"](.*?)[\'\"]\)', html)
unique_ids = set(matches)

missing = []
for id in unique_ids:
    if f'id=\"{id}\"' not in html and f'id=\'{id}\'' not in html:
        missing.append(id)

print('Missing IDs:', missing)
