import sys

with open('server.ts', 'r') as f:
    lines = f.read().split('\n')

catch_idx = -1
start_idx = -1

for i, l in enumerate(lines):
    if "app.all('/api/*'," in l:
        catch_idx = i
    if "// TEACHING PLAN APIs" in l:
        start_idx = i

if catch_idx != -1 and start_idx != -1 and start_idx > catch_idx:
    block = lines[start_idx-1:]
    del lines[start_idx-1:]
    
    # insert before the catch_all which is at catch_idx
    # but wait, by deleting the end of the list first, catch_idx hasn't changed its absolute position relative to the start
    lines = lines[:catch_idx-1] + block + lines[catch_idx-1:]
    
    with open('server.ts', 'w') as f:
        f.write('\n'.join(lines))
    print("Fixed!")
else:
    print(f"Failed to fix: catch_idx={catch_idx}, start_idx={start_idx}")
