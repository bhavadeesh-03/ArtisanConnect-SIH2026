import requests

payload = {
    'name': 'Wooden Elephant Toy',
    'category': 'Wooden Craft',
    'material': 'Teak Wood',
    'time_required': '3 days'
}

try:
    # Need to get a JWT token first.
    # The route requires get_current_user. But wait, I can just create a dummy user or login as admin.
    pass
except Exception as e:
    pass
