#!/usr/bin/env python3
"""Assemble src/ into a single self-contained index.html."""
import pathlib, urllib.parse
root = pathlib.Path(__file__).parent
src = root / "src"
SITE = "https://theshadowninjagmd.github.io/AIOS/"
TITLE = "AIOS — One place for every AI"
DESC = ("AIOS is a concept for one intelligent operating layer across every AI model, tool and workflow. "
        "Give AIOS the goal; AIOS figures out how to get it done. Explore the interactive preview.")

favicon_svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#0d0e10"/>'
               '<circle cx="32" cy="32" r="16" fill="none" stroke="#fff" stroke-width="4"/><circle cx="43" cy="21" r="6.5" fill="#fff"/></svg>')
favicon = "data:image/svg+xml," + urllib.parse.quote(favicon_svg)

ld = """{"@context":"https://schema.org","@graph":[
{"@type":"WebSite","name":"AIOS","url":"%s","description":"%s","inLanguage":"en"},
{"@type":"WebPage","name":"%s","url":"%s","description":"%s","isPartOf":{"@type":"WebSite","url":"%s"}}]}""" % (SITE, DESC, TITLE, SITE, DESC, SITE)

head = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<meta name="theme-color" content="#f5f5f7" media="(prefers-color-scheme: light)">
<meta name="color-scheme" content="light">
<link rel="canonical" href="{SITE}">
<link rel="icon" type="image/svg+xml" href="{favicon}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="AIOS">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:url" content="{SITE}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="{TITLE}">
<meta name="twitter:description" content="{DESC}">
<script type="application/ld+json">{ld}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap">
<script>document.documentElement.classList.add('js')</script>
<style>
{(src/'styles.css').read_text()}
</style>
</head>
<body>
{(src/'body.html').read_text()}
<script>
{(src/'app.js').read_text()}
</script>
</body>
</html>
"""
(root / "index.html").write_text(head)
print("built index.html", len(head)//1024, "KB")
