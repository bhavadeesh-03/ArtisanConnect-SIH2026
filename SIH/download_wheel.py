import requests
import time
import sys

url = 'https://files.pythonhosted.org/packages/b9/30/1fb4b6c31bf4e97664ffce45f7bc9fbcbb25fb47346b0a94cb22c0733d3c/opencv_contrib_python_headless-5.0.0.93-cp37-abi3-win_amd64.whl'
filename = 'opencv.whl'

def download():
    print('Starting download...')
    headers = {'User-Agent': 'Mozilla/5.0'}
    for attempt in range(5):
        try:
            with requests.get(url, headers=headers, stream=True, timeout=10) as r:
                r.raise_for_status()
                with open(filename, 'wb') as f:
                    for chunk in r.iter_content(chunk_size=8192*4):
                        if chunk:
                            f.write(chunk)
            print('Download complete!')
            return
        except Exception as e:
            print(f'Attempt {attempt+1} failed: {e}')
            time.sleep(2)
    print('All attempts failed.')
    sys.exit(1)

download()
