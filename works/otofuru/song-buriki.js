/* 音ゲー「オトフル」の曲。エレクトロスウィング（跳ねるブラスの旋律、サックスとの掛け合い、ストライドと裏打ちのピアノ、4つ打ち。おしまいは決まり文句）。このゲームのために書いたもの。src/songs/buriki.py から作る */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: "buriki", title: "ブリキの紳士", kind: "エレクトロスウィング", cat: "グルーヴ", bpm: 128, meter: 4,
  melody: ["horn", "sax"], layer: ["saxh"], drums: "drums", lyrics: null, extra: ["pno"], extraGrid: 0.5,
  preview: [96, 32],
  light: [[0, 0.15], [14, 0.3], [16, 0.6], [46, 0.65], [48, 0.5], [78, 0.7], [80, 0.3], [94, 0.6], [96, 1], [126, 1], [128, 0.7], [144, 0.3]],
  sky: {"a": ["#0c0a04", "#221a08", "#3a2c0c", "#0c0a04"], "b": ["#6a4a12", "#e0a83a", "#fff3c0", "#3a2a10"], "glow": "#ffe08a", "rain": "#e8d8a0", "fall": 1.0},
  text: `title ブリキの紳士
tempo 128
swing 0.3
reverb 1.6
delay 0.75

// intro 4｜A 8｜B 8｜K 4｜C 8｜outro 4
@horn brass vol=0.6 rev=0.25 dly=0.12
// intro
-:4 | -:4 | -:2 G5:0.5 Bb5:0.5 C6:1 | D6:1 F#5:0.5 A5:0.5 D6:1 -:1 |
// A
G5:0.5 Bb5:0.5 D6:1 -:0.5 D6:0.5 C6:0.5 Bb5:0.5 | A5:1 G5:0.5 F5:0.5 G5:1.5 -:0.5 | Bb5:0.5 C6:0.5 Eb6:1 G6:1 Eb6:1 | D6:1.5 C6:0.5 A5:0.5 F#5:0.5 D5:1 |
G5:0.5 Bb5:0.5 D6:0.5 G6:1 F6:0.5 D6:1 | Eb6:1 C6:1 G5:0.5 C6:0.5 Eb6:1 | G6:1 Eb6:0.5 Bb5:0.5 A5:0.5 C6:0.5 F#6:1 | G6:2 -:2 |
// B
-:0.5 G5:0.5 C6:0.5 Eb6:0.5 G6:1 Eb6:1 | F6:1 A5:0.5 C6:0.5 Eb6:1.5 C6:0.5 | D6:0.5 F6:0.5 Bb6:1.5 F6:0.5 D6:1 | Eb6:1 G6:1 Bb6:1 G6:0.5 Eb6:0.5 |
C6:1.5 Eb6:0.5 G6:0.5 Eb6:0.5 C6:1 | D6:0.5 F#6:0.5 A6:1 C7:1 A6:1 | Bb6:1 G6:0.5 D6:0.5 Bb5:1 G5:1 | A5:0.5 C6:0.5 D6:0.5 F#6:0.5 A6:1.5 -:0.5 |
// K
G5!:1 -:3 | G5!:1 -:3 | C6!:1 -:3 | D6!:1 -:1 D6:0.5 D6:0.5 F#6:1 |
// C
D6:1 Bb5:0.5 G5:0.5 A5:0.5 C6:0.5 F#6:1 | G6:1.5 D6:0.5 F6:1 D6:0.5 B5:0.5 | C6:0.5 Eb6:0.5 G6:1 A6:1.5 F6:0.5 | D6:0.5 F6:0.5 Bb6:1 A6:0.5 F#6:0.5 D6:1 |
G6:1 D6:0.5 Bb5:0.5 C6:1 A5:1 | Bb5:0.5 D6:0.5 G6:0.5 Bb6:0.5 B6:1.5 G6:0.5 | C7:1 G6:0.5 Eb6:0.5 F#6:0.5 A6:0.5 C7:1 | G6:3 -:1 |
// outro
G5:0.5 Bb5:0.5 D6:1 Eb6:0.5 C6:0.5 G5:1 | F#5:0.5 A5:0.5 C6:0.5 D6:0.5 F#6:1 A6:1 | G6:1 D6:0.5 D6:0.5 Eb6:1 D6:1 | -:1 F#6:1 G6!:2 |

@sax sax vol=0.5 rev=0.3 pan=0.2
// intro
D5:2 Bb4:1 D5:1 | G5:2.5 -:1.5 | -:4 | -:4 |
-:32 |
-:32 |
// K
-:1 D6:0.5 G6:0.5 F6:0.5 D6:0.5 Bb5:0.5 G5:0.5 | -:1 Bb5:0.5 D6:0.5 F6:1 D6:1 | -:1 Eb6:0.5 G6:0.5 C7:0.5 G6:0.5 Eb6:0.5 C6:0.5 | -:4 |
-:32 |
-:16 |

@saxh sax vol=0.3 rev=0.35 pan=0.25
-:16 |
-:32 |
-:32 |
-:16 |
// C
Bb5:1 G5:0.5 D5:0.5 F#5:0.5 A5:0.5 D6:1 | D6:1.5 Bb5:0.5 D6:1 B5:0.5 G5:0.5 | G5:0.5 C6:0.5 Eb6:1 F6:1.5 Eb6:0.5 | Bb5:0.5 D6:0.5 F6:1 F#6:0.5 D6:0.5 A5:1 |
D6:1 Bb5:0.5 G5:0.5 A5:1 F#5:1 | G5:0.5 Bb5:0.5 D6:0.5 G6:0.5 G6:1.5 D6:0.5 | G6:1 Eb6:0.5 C6:0.5 D6:0.5 F#6:0.5 A6:1 | D6:3 -:1 |
-:16 |

@pno piano vol=0.4 rev=0.25 pan=-0.25
// intro
-:1 G4+Bb4+D5:1 -:1 G4+Bb4+D5:1 | -:1 G4+Bb4+D5:1 -:1 G4+Bb4+D5:1 | -:1 G4+C5+Eb5:1 -:1 G4+C5+Eb5:1 | Gb4+C5+D5!:1 -:1 Gb4+C5+D5:0.5 Gb4+C5+D5:1.5 |
// A
-:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 | -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 | -:1 G4+Bb4+Eb5:1 -:1 G4+Bb4+Eb5:1 | Gb4+C5+D5:1.5 Gb4+C5+D5:0.5 -:1 Gb4+C5+D5:1 |
-:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 | -:1 G4+C5+Eb5:1 -:1 G4+C5+Eb5:1 | -:0.5 G4+Bb4+Eb5:0.5 -:0.5 G4+Bb4+Eb5:0.5 -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 | G4+Bb4+D5!:1 -:1 G4+Bb4+D5:0.5 G4+Bb4+D5:1.5 |
// B
-:1 G4+C5+Eb5:1 -:1 G4+C5+Eb5:1 | -:1 F4+A4+Eb5:1 -:1 F4+A4+Eb5:1 | -:0.5 F4+Bb4+D5:0.5 -:0.5 F4+Bb4+D5:0.5 -:0.5 F4+Bb4+D5:0.5 -:0.5 F4+Bb4+D5:0.5 | G4+Bb4+Eb5:1.5 G4+Bb4+Eb5:0.5 -:1 G4+Bb4+Eb5:1 |
-:1 G4+C5+Eb5:1 -:1 G4+C5+Eb5:1 | -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 | -:0.5 G4+Bb4+D5:1 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:1 | Gb4+C5+D5:1 Gb4+C5+D5:1 Gb4+C5+D5:1 Gb4+C5+D5:1 |
// K
G4+Bb4+D5!:1 -:3 | G4+Bb4+D5!:1 -:3 | G4+C5+Eb5!:1 -:3 | Gb4+C5+D5:1 Gb4+C5+D5:1 Gb4+C5+D5:1 Gb4+C5+D5:1 |
// C
-:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 | -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+B4+F5:0.5 -:0.5 G4+B4+F5:0.5 | -:0.5 G4+C5+Eb5:0.5 -:0.5 G4+C5+Eb5:0.5 -:0.5 F4+A4+Eb5:0.5 -:0.5 F4+A4+Eb5:0.5 | F4+Bb4+D5:1.5 F4+Bb4+D5:0.5 -:1 Gb4+C5+D5:1 |
-:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 | -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+B4+F5:0.5 -:0.5 G4+B4+F5:0.5 | G4+C5+Eb5:1 G4+C5+Eb5:1 Gb4+C5+D5:1 Gb4+C5+D5:1 | G4+Bb4+D5!:4 |
// outro
-:0.5 G4+Bb4+D5:0.5 -:0.5 G4+Bb4+D5:0.5 -:0.5 G4+C5+Eb5:0.5 -:0.5 G4+C5+Eb5:0.5 | -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 -:0.5 Gb4+C5+D5:0.5 | G4+Bb4+D5!:1 -:3 | -:1 Gb4+C5+D5:1 G4+Bb4+D5!:2 |

@bass bass vol=0.58
// intro
G2:2 D3:2 | G2:2 D3:2 | C3:1 G3:1 C3:1 G3:1 | D2:1 Gb2:1 A2:1 Gb2:1 |
// A
G2:1 D3:1 G2:1 D3:1 | F2:1 D3:1 F2:1 D3:1 | Eb2:1 Bb2:1 Eb3:1 Bb2:1 | D2:1 Gb2:1 A2:1 Gb2:1 |
G2:1 D3:1 G2:1 D3:1 | C3:1 G3:1 C4:1 G3:1 | Eb2:1 G2:1 D2:1 Gb2:1 | G3:1 F3:1 D3:1 B2:1 |
// B
C3:1 Eb3:1 G3:1 E3:1 | F3:1 Eb3:1 C3:1 A2:1 | Bb2:1 F3:1 Bb3:1 F3:1 | Eb2:1 G2:1 Bb2:1 Db2:1 |
C3:1 G3:1 C3:1 G3:1 | D2:1 Gb2:1 A2:1 Gb2:1 | G3:1 D3:1 Bb2:1 Eb2:1 | D2:1 D2:1 Gb2:1 Gb2:1 |
// K
G2:1 -:3 | G2:1 -:3 | C3:1 -:3 | D2:1 Gb2:1 A2:1 Gb2:1 |
// C
G2:1 Bb2:1 D2:1 Gb2:1 | G2:1 Bb2:1 G2:1 B2:1 | C3:1 Eb3:1 F2:1 A2:1 | Bb2:1 D3:1 D2:1 Gb2:1 |
G2:1 D3:1 D2:1 Gb2:1 | G2:1 Bb2:1 G2:1 B2:1 | C3:1 Eb3:1 D2:1 Gb2:1 | G2:2 D3:2 |
// outro
G2:1 Bb2:1 C3:1 Db3:1 | D2:1 Gb2:1 A2:1 Gb2:1 | G2:1 -:3 | -:1 D2:1 G2:2 |

@drums drums len=0.5 vol=0.5
// intro
k - k - k - k - | k - k - k - k - | k h k h k h k h | k o k+c o k s s s |
// A
k+y o k+c o k o k+c o | k o k+c o k o k+c o | k o k+c o k o k+c s?? | k o k+c o k k k+c o |
k o k+c o k o k+c o | k o k+c o k o k+c s?? | k o k+c o k k k+c o | k o k+c o s s t l |
// B
k+y o k+c o k o k+c o | k w k+c w k w k+c w | k w k+c w k w k+c w | k o k+c o k o k+c s?? |
k+z - k+c+z z k+z - k+c+z z | k+z - k+c+z z k+z - k+c+z z | k o k+c o k k k+c o | k o k+c o k s s s |
// K
k+y - - - - - c - | k+y - - - - - c - | k+y - - - - - c - | s - s s - s s s |
// C
k+y o k+c o k o k+c o | k+z - k+c+z z k+z - k+c+z z | k o k+c o k k k+c o | k+z - k+c+z z k+z - k+c+z z |
k+y o k+c o k o k+c o | k+z - k+c+z z k+z - k+c+z z | k o k+c o k k k+c o | k o k+c o s s t l |
// outro
k+y o k+c o k o k+c o | k o k+c o k o k+c s?? | k+y - - - - - c - | - - k+c - k+y:2 |
`
});
