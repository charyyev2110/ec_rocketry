#!/usr/bin/env python3
"""
Builds js/gallery-data.js from a folder of photos and videos.

Run it from the site folder every time you add or remove files:

    python3 tools/make_gallery.py                 # uses img/group_pics
    python3 tools/make_gallery.py img/some_folder # or any other folder

Optional captions: put a file called captions.txt inside the folder, one line per file:
    IMG_4425.webp | Talking with the judges
Files without a caption are shown without one.
"""
import os, re, struct, sys
from urllib.parse import quote

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOLDER = sys.argv[1] if len(sys.argv) > 1 else "img/group_pics"

PHOTO = {".webp", ".jpg", ".jpeg", ".png", ".gif", ".avif"}
VIDEO = {".mp4", ".webm"}              # .mov often will not play in browsers: convert to .mp4 first
SKIP_PREFIXES = ("Screenshot", ".")    # files starting with these words are left out. Edit as needed.

def natural(s):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", s)]

# ---- read width/height without any extra libraries (so tiles can be sized by shape) ----
def img_size(fp):
    try:
        d = open(fp, "rb").read(1 << 20)
        if d[:8] == b"\x89PNG\r\n\x1a\n":
            return struct.unpack(">II", d[16:24])
        if d[:6] in (b"GIF87a", b"GIF89a"):
            return struct.unpack("<HH", d[6:10])
        if d[:4] == b"RIFF" and d[8:12] == b"WEBP":
            k = d[12:16]
            if k == b"VP8X":
                return 1 + int.from_bytes(d[24:27], "little"), 1 + int.from_bytes(d[27:30], "little")
            if k == b"VP8L":
                b = struct.unpack("<I", d[21:25])[0]
                return (b & 0x3FFF) + 1, ((b >> 14) & 0x3FFF) + 1
            if k == b"VP8 ":
                w, h = struct.unpack("<HH", d[26:30])
                return w & 0x3FFF, h & 0x3FFF
        if d[:2] == b"\xff\xd8":
            i, orient = 2, 1
            while i + 4 < len(d):
                if d[i] != 0xFF:
                    i += 1
                    continue
                m = d[i + 1]
                if m == 0xD8 or 0xD0 <= m <= 0xD7 or m == 0x01:
                    i += 2
                    continue
                n = struct.unpack(">H", d[i + 2:i + 4])[0]
                if m == 0xE1 and d[i + 4:i + 10] == b"Exif\x00\x00":
                    t = d[i + 10:]
                    e = "<" if t[:2] == b"II" else ">"
                    off = struct.unpack(e + "I", t[4:8])[0]
                    cnt = struct.unpack(e + "H", t[off:off + 2])[0]
                    for j in range(cnt):
                        ent = t[off + 2 + 12 * j: off + 14 + 12 * j]
                        if struct.unpack(e + "H", ent[:2])[0] == 0x0112:
                            orient = struct.unpack(e + "H", ent[8:10])[0]
                if 0xC0 <= m <= 0xCF and m not in (0xC4, 0xC8, 0xCC):
                    h, w = struct.unpack(">HH", d[i + 5:i + 9])
                    return (h, w) if orient in (5, 6, 7, 8) else (w, h)
                i += 2 + n
    except Exception:
        pass
    return None

def video_size(fp):
    """Width/height of an mp4 (phone videos are often rotated, which is handled)."""
    try:
        d = open(fp, "rb").read()
        pos = 0
        while True:
            pos = d.find(b"tkhd", pos)
            if pos < 0:
                return None
            b = pos + 4
            ver = d[b]
            o = b + (40 if ver == 0 else 52)          # start of the 3x3 matrix
            m = struct.unpack(">9i", d[o:o + 36])
            w, h = struct.unpack(">II", d[o + 36:o + 44])
            w, h = w >> 16, h >> 16
            pos += 4
            if w and h:
                return (h, w) if m[0] == 0 and m[1] != 0 else (w, h)
    except Exception:
        return None

path = os.path.join(SITE, FOLDER)
if not os.path.isdir(path):
    sys.exit(f"Folder not found: {path}\nPut your photos in {FOLDER} (inside the site folder) and run this again.")

captions = {}
cap_file = os.path.join(path, "captions.txt")
if os.path.exists(cap_file):
    for line in open(cap_file, encoding="utf-8"):
        if "|" in line:
            name, cap = line.split("|", 1)
            captions[name.strip()] = cap.strip()

items, skipped = [], []
for name in sorted(os.listdir(path), key=natural):
    ext = os.path.splitext(name)[1].lower()
    if name.startswith(SKIP_PREFIXES):
        skipped.append(name)
        continue
    if ext in PHOTO:
        kind = "photo"
    elif ext in VIDEO:
        kind = "video"
    else:
        if ext and name != "captions.txt":
            skipped.append(name)
        continue
    size_mb = os.path.getsize(os.path.join(path, name)) / 1e6
    if kind == "video" and size_mb > 90:
        print(f"WARNING: {name} is {size_mb:.0f} MB. GitHub rejects files over 100 MB. Compress it first.")
    fp = os.path.join(path, name)
    wh = (img_size(fp) if kind == "photo" else video_size(fp)) or (0, 0)
    items.append({"type": kind, "src": FOLDER.rstrip("/") + "/" + quote(name), "caption": captions.get(name, ""), "w": wh[0], "h": wh[1]})

out = os.path.join(SITE, "js", "gallery-data.js")
with open(out, "w", encoding="utf-8") as f:
    f.write("/* Generated by tools/make_gallery.py. Do not edit by hand. */\nwindow.GALLERY = [\n")
    for it in items:
        cap = it["caption"].replace("\\", "\\\\").replace('"', '\\"')
        f.write(f'  {{ type: "{it["type"]}", src: "{it["src"]}", caption: "{cap}", w: {it["w"]}, h: {it["h"]} }},\n')
    f.write("];\n")

photos = sum(i["type"] == "photo" for i in items)
print(f"Wrote {out}")
print(f"{len(items)} items: {photos} photos, {len(items) - photos} videos. Skipped {len(skipped)}: {', '.join(skipped[:8])}")
