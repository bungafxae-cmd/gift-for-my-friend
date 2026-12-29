from base64 import b64encode
from pathlib import Path


root = Path(__file__).resolve().parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
js = (root / "app.js").read_text(encoding="utf-8")
hero = b64encode((root / "assets" / "hero.webp").read_bytes()).decode("ascii")

css = css.replace("assets/hero.webp", "data:image/webp;base64," + hero)
html = html.replace('<html lang="ru">', '<html lang="ru" data-portable>')
html = html.replace(
    '<link rel="stylesheet" href="style.css">', "<style>\n" + css + "\n</style>"
)
html = html.replace('  <script src="app.js" defer></script>\n', "")
html = html.replace("</body>", "<script>\n" + js + "\n</script>\n</body>")
(root / "Дневник Ромы.html").write_text(html, encoding="utf-8")
