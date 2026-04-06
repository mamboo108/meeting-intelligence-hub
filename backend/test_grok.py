import sys
import os
sys.path.insert(0, os.path.abspath('.'))
from services.llm import extract_action_items_and_decisions

try:
    res = extract_action_items_and_decisions('Bob: We decided to use React. Alice, can you create the header by Tuesday?')
    print('SUCCESS:', res)
except Exception as e:
    print('ERROR:', e)
