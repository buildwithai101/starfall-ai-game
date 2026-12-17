# Runs the real game headlessly (autopilot, 2 steps per video frame) and writes events.json so the soundtrack can sync SFX to real gameplay.
import json, os
from playwright.sync_api import sync_playwright
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'events.json')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':390,'height':844})
    pg.goto('http://localhost:8769/project/index.html'); pg.wait_for_function('window.G'); pg.evaluate('G.manual();G.reset();G.S.auto=true')
    ev = pg.evaluate('()=>{for(let f=0;f<900;f++){G.step();G.step()}return {events:G.S.events,score:G.S.score,over:G.S.over}}')
    b.close()
res = {'score': ev['score'], 'over': ev['over'], 'events': [{'t': round(e['step']/60, 3), 'type': e['type']} for e in ev['events']]}
json.dump(res, open(out, 'w')); print(res['score'], res['over'], [e for e in res['events'] if e['type'] != 'star'])
