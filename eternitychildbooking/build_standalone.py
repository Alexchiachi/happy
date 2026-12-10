#!/usr/bin/env python3
"""
把 index.html 與 styles.css、config.js、i18n.js、app.js 合併成單一檔案 standalone.html。

改了上面任何一個檔案之後執行：

    python3 eternitychildbooking/build_standalone.py

standalone.html 不要手改，改了下次合併就會被蓋掉。
"""
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent


def read(name: str) -> str:
    return (HERE / name).read_text(encoding='utf-8')


def build() -> str:
    html = read('index.html')

    css_tag = re.compile(r'<link rel="stylesheet" href="styles\.css(?:\?v=[^"]*)?">')
    if len(css_tag.findall(html)) != 1:
        sys.exit('index.html 裡找不到唯一的 styles.css 連結')
    html = css_tag.sub(lambda _m: '<style>\n' + read('styles.css') + '\n</style>', html)

    js_tags = re.compile(
        r'\n*<script src="config\.js(?:\?v=[^"]*)?"></script>\n'
        r'<script src="i18n\.js(?:\?v=[^"]*)?"></script>\n'
        r'<script src="app\.js(?:\?v=[^"]*)?"></script>')
    if len(js_tags.findall(html)) != 1:
        sys.exit('index.html 裡找不到 config.js、i18n.js、app.js 三行連續的 script')
    js = '\n'.join(read(n) for n in ('config.js', 'i18n.js', 'app.js'))
    # 用函式當取代值，避免 JS 裡的 \1、$ 之類被當成取代語法
    html = js_tags.sub(lambda _m: '\n<script>\n' + js + '\n</script>', html)
    return html


if __name__ == '__main__':
    out = build()
    if '--check' in sys.argv:
        same = (HERE / 'standalone.html').read_text(encoding='utf-8') == out
        print('standalone.html 是最新的' if same else 'standalone.html 跟原始檔不一致')
        sys.exit(0 if same else 1)
    (HERE / 'standalone.html').write_text(out, encoding='utf-8')
    print('已產生 standalone.html')
