import os
import sys
sys.path.append('C:\\Users\\SRI PAVANI\\Desktop\\VASANTH_SIH\\SIH\\backend')
from app.services.gemini_service import generate_product_description

try:
    desc = generate_product_description({
        'name': 'Handwoven Cotton Kalamkari Saree',
        'category': 'Handloom',
        'material': 'Cotton',
        'price': '2500',
        'time_required': '7 days'
    })
    print(f'SUCCESS:\n{desc}')
except Exception as e:
    print(f'ERROR: {e}')
