import json

path = r"C:\Users\SRI PAVANI\.gemini\antigravity-ide\brain\3b836bc0-0485-48ba-b029-3351cdafdd7e\.system_generated\logs\transcript_full.jsonl"
try:
    with open(path, 'r', encoding='utf-8') as f:
        for line in f:
            if 'export const products =' in line:
                idx = line.find('export const products =')
                start = idx
                end = line.find('];', start) + 2
                print(line[start:end])
                break
except Exception as e:
    print(e)
