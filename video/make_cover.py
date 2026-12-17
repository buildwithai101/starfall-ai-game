# Renders the reel cover from the real scene (frame 60 = hook text + game in action). Needs the server on port 8769.
import os
from playwright.sync_api import sync_playwright
from PIL import Image
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'cover'); os.makedirs(out, exist_ok=True)
full = os.path.join(out, 'cover_1080x1920.png')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1080,'height':1920})
    pg.goto('http://localhost:8769/video/reel.html'); pg.wait_for_function('window.ready()'); pg.evaluate('window.frames[0].G.manual()')
    for f in range(0, 61): pg.evaluate(f'frame({f})')
    pg.screenshot(path=full); b.close()
Image.open(full).crop((0, 240, 1080, 1680)).save(os.path.join(out, 'cover_grid_1080x1440.png'))  # 3:4 profile-grid crop
print('cover saved in', os.path.abspath(out))
