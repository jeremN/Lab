"""Run at the repo root with a local HTTP server on 8248 and Playwright installed."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from base64 import b64decode
from io import BytesIO
from PIL import Image
with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=chrome.new_page(viewport={'width':2560,'height':2560})
    page.on('pageerror',lambda e: print(e))
    page.goto('http://localhost:8248/labs/florilege/?bake')
    page.wait_for_selector('[data-ready=bake]',timeout=120000)
    pixels=page.evaluate("document.querySelector('canvas').toDataURL()")
    Image.open(BytesIO(b64decode(pixels.split(',')[1]))).save(Path(__file__).with_name('meadow.webp'),quality=92)
    chrome.close()
