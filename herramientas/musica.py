"""Desde la raíz, con npm start en otro terminal: python3 herramientas/musica.py"""
import os
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

# Dos tomas mono por nivel en el mismo archivo. La mezcla del juego aporta el
# espacio estéreo. Cada toma incluye la caída completa de su última nota.
render = """async id => {
  const {scheduleBar} = await import('./js/audio/music.js');
  const {INTRO, FORM, slotSeconds} = await import('./js/audio/themes.js');
  const bar = 8 * slotSeconds(id), rate = 32000;
  const start = .2, second = start + (INTRO + FORM) * bar + 2;
  const c = new OfflineAudioContext(1, Math.ceil((second + FORM * bar + 2) * rate), rate);
  let seed = id + 1;
  Math.random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  // Programar por bloques evita mantener miles de osciladores activos.
  for (let i = 0; i < INTRO + 2*FORM; i++) {
    const alt = i >= INTRO + FORM;
    const at = alt ? second + (i - INTRO - FORM)*bar : start + i*bar;
    c.suspend(at-.1).then(() => {
      scheduleBar(c,c.destination,id,alt ? i+FORM : i,at);
      c.resume();
    });
  }
  const data = (await c.startRendering()).getChannelData(0);
  const bytes = new Int16Array(data.length);
  for (let i=0;i<data.length;i++) bytes[i]=Math.round(Math.max(-1,Math.min(1,data[i]))*32767);
  await fetch('/render-pcm',{method:'POST',body:bytes});
}"""
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page = browser.new_page()
    page.route('**/render-musica', lambda route: route.fulfill(content_type='text/html',body='<html></html>'))
    pcm = []
    def receive(route):
        pcm.append(route.request.post_data_buffer)
        route.fulfill(body='ok')
    page.route('**/render-pcm', receive)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:5180/').rstrip('/') + '/render-musica')
    count = page.evaluate("async()=> (await import('./js/audio/themes.js')).THEMES.length")
    folder = Path('js/audio/music')
    folder.mkdir(exist_ok=True)
    for i in range(int(os.getenv("FIRST",0)),int(os.getenv("END",count))):
        page.evaluate(render, i)
        raw = pcm.pop()
        target = folder / f'{i}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','32000','-ac','1','-i','-',
                        '-af','highpass=f=44,equalizer=f=240:t=q:w=1:g=1.2,equalizer=f=3400:t=q:w=1:g=-1',
                        '-b:a','80k',str(target)],input=raw,check=True)
        print(target,flush=True)
    browser.close()
