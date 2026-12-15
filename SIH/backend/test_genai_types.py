import os
from google import genai
from google.genai import types
import inspect

print([a for a in dir(types.Part) if not a.startswith('_')])
print([a for a in dir(types.InlineData) if not a.startswith('_')])
