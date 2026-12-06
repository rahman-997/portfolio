# V29 — Lossless icon optimization

V28 all four workflows passed. Recompressed the five existing indexed PNGs without changing any non-IDAT chunks. Verified original chunk CRCs and original zlib Adler-32, then decoded each new fixed-Huffman stream and compared every filtered scanline byte against the original. No pixel, dimensions, palette, design or runtime changes. CI independent PNG validation still required on this commit.

```json
[
  {
    "path": "public/icons/apple-touch-icon.png",
    "before": 16508,
    "after": 1600,
    "identicalDecodedBytes": 16380,
    "adler32": "1652162d"
  },
  {
    "path": "public/icons/icon-192.png",
    "before": 18752,
    "after": 1587,
    "identicalDecodedBytes": 18624,
    "adler32": "cda72078"
  },
  {
    "path": "public/icons/icon-512.png",
    "before": 131722,
    "after": 4112,
    "identicalDecodedBytes": 131584,
    "adler32": "77ad2ef2"
  },
  {
    "path": "public/icons/icon-maskable-512.png",
    "before": 131722,
    "after": 3792,
    "identicalDecodedBytes": 131584,
    "adler32": "4bfe17"
  },
  {
    "path": "public/icons/instagram-avatar.png",
    "before": 131722,
    "after": 3768,
    "identicalDecodedBytes": 131584,
    "adler32": "4f2e6ea7"
  }
]
```

No production deployment or approval of the AXIS candidate.
