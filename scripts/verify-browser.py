"""Sandbox verification helper (Python Playwright + axe-core). NOT needed to run the app.
Usage: `npm run build`, serve dist (for example `npx vite preview --port 4173`), then `python3 scripts/verify-browser.py`.
Writes screenshots, a layout/behaviour report and an axe-core report under docs/phase-01c-screenshots/ and docs/phase-01c-reports/."""
import json, os, re, sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
SHOTS, REPORTS = 'docs/phase-01c-screenshots', 'docs/phase-01c-reports'
for d in (f'{SHOTS}/after', f'{SHOTS}/responsive', f'{SHOTS}/interaction', REPORTS): os.makedirs(d, exist_ok=True)
VIEWS = ['overview', 'explorer', 'learn', 'recall', 'practice', 'academic']
TABS = ['overview', 'timer', 'stopwatch', 'focus', 'interlude', 'rhythm', 'history']
WIDTHS = {'360': (360, 800), '768': (768, 1024), '1024': (1024, 768), '1440': (1440, 900)}
AXE = open('node_modules/axe-core/axe.min.js').read()
layout, axe, checks, errors = {}, {}, {}, []

def enter(pg):
    pg.goto(BASE); pg.get_by_role('button', name='Enter the sample workspace').click(); pg.wait_for_timeout(700)
def goto(pg, route, wait=1500):
    pg.evaluate(f"location.hash='/{route}'"); pg.wait_for_timeout(wait)
def run_axe(pg, label):
    pg.evaluate(AXE)
    axe[label] = pg.evaluate("axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}}).then(r=>({v:r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.length,targets:v.nodes.slice(0,3).map(n=>n.target.join(' '))})),passes:r.passes.length,incomplete:r.incomplete.map(i=>i.id),incTargets:r.incomplete.map(i=>({id:i.id,t:i.nodes.slice(0,2).map(n=>n.target.join(' ')),msg:(i.nodes[0].any[0]||{}).message||''}))}))")
def info(pg):
    return pg.evaluate("""() => { const h = document.querySelector('header'); const scrollers = [...document.querySelectorAll('*')].filter(e => { const o = getComputedStyle(e).overflowY; return (o==='auto'||o==='scroll') && e.scrollHeight > e.clientHeight + 1 }).map(e => e.id || e.tagName.toLowerCase())
      return { pageScroll: document.documentElement.scrollHeight - innerHeight, overflowX: document.documentElement.scrollWidth - innerWidth, regions: scrollers, toolbarTop: h ? Math.round(h.getBoundingClientRect().top) : -1 } }""")
def txt(pg, sel='[role=timer]'): return pg.locator(sel).first.inner_text()
def secs(t):
    p = [int(x) for x in t.split(':')]; return sum(v * 60 ** i for i, v in enumerate(reversed(p)))

with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. Every workspace and every Chronos view at four widths
    for wn, (w, h) in WIDTHS.items():
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errors.append(str(e)))
        enter(pg)
        for v in VIEWS + [f'chronos/{t}' for t in TABS]:
            goto(pg, v); key = f"{wn}-{v.replace('/', '-')}"
            layout[key] = info(pg); pg.screenshot(path=f'{SHOTS}/responsive/{key}.png')
            if wn == '1440': pg.screenshot(path=f'{SHOTS}/after/{v.replace("/", "-")}.png')
            if wn in ('360', '1440'): run_axe(pg, key)
        pg.close()

    # 2. Real-time timer behaviour at desktop size
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); pg.on('pageerror', lambda e: errors.append(str(e))); enter(pg); goto(pg, 'chronos/timer')
    pg.get_by_role('button', name='Add timer', exact=True).click(); pg.get_by_role('button', name=re.compile('^Start Timer')).click(); pg.wait_for_timeout(1100)
    a = secs(txt(pg)); pg.wait_for_timeout(3000); b2 = secs(txt(pg))
    checks['timer_real_seconds_elapsed_in_3s'] = a - b2
    pg.screenshot(path=f'{SHOTS}/after/timer-running.png'); run_axe(pg, '1440-timer-running')
    goto(pg, 'academic', 1000); t1 = secs(txt(pg)); pg.wait_for_timeout(2000); t2 = secs(txt(pg))
    checks['mini_timer_visible_and_counting_on_other_workspace'] = [t1 - t2, pg.locator('header [role=timer]').count()]
    pg.locator('[data-mini-timer]').click(); pg.wait_for_timeout(400)
    pg.screenshot(path=f'{SHOTS}/after/mini-timer-expanded.png'); run_axe(pg, '1440-mini-expanded')
    pg.get_by_role('region', name='Timer panel').get_by_role('button', name='Pause', exact=True).click(); pg.wait_for_timeout(300); f1 = txt(pg); pg.wait_for_timeout(2200); f2 = txt(pg)
    checks['pause_freezes_display'] = f1 == f2
    pg.get_by_role('region', name='Timer panel').get_by_role('button', name='Resume', exact=True).click(); pg.wait_for_timeout(2300)
    checks['resume_continues'] = secs(f2) - secs(txt(pg))
    # timer completion in real time (5 s)
    goto(pg, 'chronos/timer'); pg.get_by_label('Minutes').fill('0'); pg.get_by_label('Seconds').fill('5'); pg.get_by_role('button', name='Add timer', exact=True).click()
    pg.get_by_role('button', name=re.compile('^Start Timer')).first.click(); pg.wait_for_timeout(6500)
    checks['timer_completes_in_real_time'] = pg.get_by_text('Complete. Time for a pause?').count()
    pg.screenshot(path=f'{SHOTS}/after/timer-complete.png'); pg.close()

    # 3. Stopwatch, focus session, interlude flows
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); pg.on('pageerror', lambda e: errors.append(str(e))); enter(pg); goto(pg, 'chronos/stopwatch')
    pg.get_by_role('button', name='Start', exact=True).click(); pg.wait_for_timeout(1500); pg.get_by_role('button', name='Lap', exact=True).click(); pg.wait_for_timeout(1200); pg.get_by_role('button', name='Lap', exact=True).click(); pg.wait_for_timeout(600)
    pg.screenshot(path=f'{SHOTS}/after/stopwatch-laps.png'); pg.get_by_role('button', name='End and save session').click(); pg.wait_for_timeout(500); pg.screenshot(path=f'{SHOTS}/after/stopwatch-summary.png')
    goto(pg, 'chronos/focus'); pg.get_by_label('Session intention (optional)').fill('Finish the validation exercise')
    pg.get_by_label('Unit').select_option('u1'); pg.get_by_label('Topic').select_option('t3'); pg.get_by_label('Learning item').select_option('i9')
    pg.screenshot(path=f'{SHOTS}/after/focus-setup.png'); run_axe(pg, '1440-focus-setup')
    pg.get_by_role('button', name='Begin focus session').click(); pg.wait_for_timeout(1500)
    checks['focus_mode_on'] = pg.get_by_text('Focus mode').count() > 0; pg.screenshot(path=f'{SHOTS}/after/focus-session-running.png'); run_axe(pg, '1440-focus-session')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(600); checks['session_survives_leaving_focus_mode'] = pg.locator('[data-mini-timer]').inner_text().find('Finish the validation') >= 0
    pg.locator('[data-mini-timer]').click(); pg.get_by_role('region', name='Timer panel').get_by_role('button', name='End session').click(); pg.wait_for_timeout(900)
    pg.screenshot(path=f'{SHOTS}/after/focus-summary.png'); run_axe(pg, '1440-focus-summary')
    # Interlude
    pg.keyboard.press('Control+k'); pg.wait_for_selector('[role=dialog]'); pg.keyboard.type('Enter The Interlude'); pg.keyboard.press('Enter'); pg.wait_for_selector('[role=dialog][aria-label="The Interlude"]'); pg.wait_for_timeout(1100)
    pg.screenshot(path=f'{SHOTS}/after/interlude-idle.png'); run_axe(pg, '1440-interlude-idle')
    checks['workspace_inert_behind_interlude'] = pg.evaluate("!!document.querySelector('[inert]')")
    pg.get_by_role('button', name=re.compile('^Begin \\d+ minute break')).click(); pg.wait_for_timeout(1500)
    pg.get_by_text('Café Noesis').click(); pg.get_by_role('button', name='+ Tea').click(); pg.get_by_role('button', name='+ Water').click()
    pg.get_by_role('button', name='Rain').click(); pg.wait_for_timeout(500)
    pg.screenshot(path=f'{SHOTS}/after/interlude-running-cafe.png'); run_axe(pg, '1440-interlude-running')
    for _ in range(25): pg.keyboard.press('Tab')
    checks['interlude_focus_trap_holds'] = pg.evaluate("!!document.activeElement.closest('[role=dialog]')")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(1300); checks['interlude_closed_with_escape'] = pg.locator('[role=dialog][aria-label="The Interlude"]').count() == 0
    checks['app_not_inert_after_return'] = pg.evaluate("!document.querySelector('[inert]')")
    # quiet mode
    pg.keyboard.press('Control+k'); pg.wait_for_selector('[role=dialog]'); pg.keyboard.type('Quiet mode'); pg.keyboard.press('Enter'); pg.wait_for_timeout(500); goto(pg, 'overview'); pg.screenshot(path=f'{SHOTS}/after/quiet-mode-command-center.png'); run_axe(pg, '1440-quiet-overview')
    # heatmap keyboard + history inspector
    goto(pg, 'chronos/rhythm'); cell = pg.locator('[role=group][aria-label^="Study activity calendar"] button').nth(40); cell.focus(); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    checks['heatmap_arrows_select_day'] = pg.locator('[role=group][aria-label^="Study activity calendar"] button[aria-pressed=true]').count() == 1
    pg.screenshot(path=f'{SHOTS}/after/rhythm-day-selected.png'); run_axe(pg, '1440-rhythm-selected')
    goto(pg, 'chronos/history'); pg.get_by_role('button', name=re.compile(r'^S-\d{4}$')).first.click(); pg.wait_for_timeout(500); pg.screenshot(path=f'{SHOTS}/after/history-inspector.png'); run_axe(pg, '1440-history-inspector')
    pg.close()

    # 4. Drawers and mini timer at 360 px
    pg = b.new_page(viewport={'width': 360, 'height': 800}); pg.on('pageerror', lambda e: errors.append(str(e))); enter(pg); goto(pg, 'chronos/timer')
    pg.get_by_role('button', name='Add timer', exact=True).click(); pg.get_by_role('button', name=re.compile('^Start Timer')).click(); pg.wait_for_timeout(600)
    pg.locator('[data-mini-timer]').click(); pg.wait_for_timeout(400); pg.screenshot(path=f'{SHOTS}/responsive/360-mini-timer-open.png'); run_axe(pg, '360-mini-open')
    pg.keyboard.press('Escape'); pg.get_by_role('button', name='Open navigation').click(); pg.wait_for_timeout(450); pg.screenshot(path=f'{SHOTS}/responsive/360-nav-drawer.png'); run_axe(pg, '360-nav-drawer')
    pg.close()

    # 5. Reduced motion (OS emulation)
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce'); pg = ctx.new_page(); enter(pg)
    checks['reduced_motion_flag_from_os'] = pg.evaluate('document.documentElement.dataset.reduced'); goto(pg, 'chronos/timer')
    pg.get_by_role('button', name='Add timer', exact=True).click(); pg.get_by_role('button', name=re.compile('^Start Timer')).click(); pg.wait_for_timeout(700)
    checks['reduced_motion_ring_transition'] = pg.evaluate("getComputedStyle(document.querySelector('figure, svg circle[stroke-linecap=round]')).transitionDuration")
    pg.keyboard.press('Control+k'); pg.keyboard.type('Enter The Interlude'); pg.keyboard.press('Enter'); pg.wait_for_selector('[role=dialog][aria-label="The Interlude"]'); pg.wait_for_timeout(400)
    checks['reduced_motion_steam_animation'] = pg.evaluate("getComputedStyle(document.querySelector('.steam')).animationName"); pg.screenshot(path=f'{SHOTS}/after/interlude-reduced-motion.png'); ctx.close()

    # 6. Short interaction recording
    ctx = b.new_context(viewport={'width': 1280, 'height': 800}, record_video_dir=f'{SHOTS}/interaction', record_video_size={'width': 1280, 'height': 800}); pg = ctx.new_page(); enter(pg)
    steps = [lambda: (pg.keyboard.press('g'), pg.keyboard.press('t')), lambda: pg.get_by_role('tab', name='Timer').click(), lambda: pg.get_by_role('button', name='Add timer', exact=True).click(),
             lambda: pg.get_by_role('button', name=re.compile('^Start Timer')).click(), lambda: (pg.keyboard.press('g'), pg.keyboard.press('a')), lambda: pg.locator('[data-mini-timer]').click(),
             lambda: pg.keyboard.press('Escape'), lambda: (pg.keyboard.press('g'), pg.keyboard.press('t')), lambda: pg.get_by_role('tab', name='Study Rhythm').click(),
             lambda: pg.keyboard.press('Control+k'), lambda: pg.keyboard.type('Enter The Interlude'), lambda: pg.keyboard.press('Enter'), lambda: pg.get_by_role('button', name=re.compile('^Begin')).click(), lambda: pg.keyboard.press('Escape')]
    for s in steps: s(); pg.wait_for_timeout(1100)
    ctx.close(); b.close()
    vids = sorted((f for f in os.listdir(f'{SHOTS}/interaction') if f.endswith('.webm')), key=lambda f: os.path.getmtime(f'{SHOTS}/interaction/{f}'))
    if vids: os.replace(f'{SHOTS}/interaction/{vids[-1]}', f'{SHOTS}/interaction/key-flows.webm')
    for f in vids[:-1]: os.remove(f'{SHOTS}/interaction/{f}')

bad = {k: v['v'] for k, v in axe.items() if v['v']}
json.dump({'layout': layout, 'checks': checks, 'consoleErrors': errors}, open(f'{REPORTS}/browser-checks.json', 'w'), indent=1)
json.dump(axe, open(f'{REPORTS}/axe-results.json', 'w'), indent=1)
print('PAGE scroll>0 / overflowX>0:', {k: (v['pageScroll'], v['overflowX']) for k, v in layout.items() if v['pageScroll'] > 0 or v['overflowX'] > 0})
print('checks:', json.dumps(checks)); print('console errors:', errors)
inc = {}
for k, v in axe.items():
    for i in v['incomplete']: inc.setdefault(i, []).append(k)
for k, v in list(axe.items())[:60]:
    for it in v.get('incTargets', []): print('  review', k, it['id'], it['t'][:2], it['msg'][:90])
print('axe scans:', len(axe), '| scans with violations:', len(bad), '| manual-review items:', {k: len(v) for k, v in inc.items()}, 'e.g.', {k: v[:2] for k, v in inc.items()})
agg = {}
for k, vs in bad.items():
    for v in vs: agg.setdefault((v['impact'], v['id'], v['help']), []).append((k, v['targets'][0]))
for (imp, rid, helpt), hits in sorted(agg.items()): print(f'  {imp} {rid}: {helpt} | scans={len(hits)} | e.g. {hits[0][0]} {hits[0][1]}')
