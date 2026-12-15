import io
lines = io.open('artisan.html', encoding='utf-8', errors='ignore').readlines()
for i, line in enumerate(lines):
    if 'type="file"' in line.lower() or "type='file'" in line.lower():
        start = max(0, i-5)
        end = min(len(lines), i+25)
        print(f'--- Line {i} ---')
        print(''.join(lines[start:end]))
