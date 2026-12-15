import json
import os

brain_dir = r"C:\Users\SRI PAVANI\.gemini\antigravity-ide\brain"
for root, dirs, files in os.walk(brain_dir):
    if "transcript_full.jsonl" in files:
        path = os.path.join(root, "transcript_full.jsonl")
        try:
            with open(path, 'r', encoding='utf-8') as f:
                for line in f:
                    if 'export const products =' in line:
                        print(f"Found in {path}")
                        idx = line.find('export const products =')
                        # extract the whole array
                        start = idx
                        end = line.find('];', start) + 2
                        if end > start + 2:
                            print(line[start:start+1000])
                            print("...")
                            print("Total length:", end - start)
                            break
        except Exception as e:
            pass
