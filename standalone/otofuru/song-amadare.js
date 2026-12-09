/* 音ゲー「オトフル」の曲。ドラムファンク（細かく組んだブレイクが主役。叩くのはドラム。リムが4拍子の上を3つ刻み・5つ刻みでずれていく。途中でニ短調へ寄り道する）。このゲームのために書いたもの。src/songs/amadare.py から作る */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: "amadare", title: "雨だれポリリズム", kind: "ドラムファンク", cat: "ブレイク", bpm: 170, meter: 4,
  melody: ["brk"], drums: "brk", lyrics: null, extra: ["bell"], extraGrid: 0.5,
  preview: [144, 32],
  light: [[0, 0.03], [30, 0.15], [32, 0.4], [62, 0.45], [64, 0.6], [94, 0.65], [96, 0.15], [110, 0.3], [112, 0.5], [142, 0.7], [144, 1], [174, 1], [178, 0.4], [192, 0.1]],
  sky: {"a": ["#04080a", "#0a1a1e", "#102c30", "#04080a"], "b": ["#14464a", "#4aa8a0", "#e0fff0", "#0e2e30"], "glow": "#b0ffe8", "rain": "#7ad8e8", "fall": 1.0},
  text: `title 雨だれポリリズム
tempo 170
reverb 3.0
delay 0.75

// intro 8｜A 8｜B 8｜K 4｜C 8｜D 8｜outro 4
@brk drums kit=dnb len=0.25 vol=0.95
// intro
-:4 | -:4 | k - - - - - - - s - - - - - - - | k - - - - - - - s - - - - - - - |
k - - - - - s?? - s - - s?? - - k - | k - - - - s?? - - s - - - k - s?? - | k - - - - - k - s - - - - k - - | k - - k - - s - - k - - s - s s |
// A
k - - - s - - k - - k - s - - - | k - - k s - - - - k - - s - - s?? | k - - - s - - k - - k - s - - - | k - - - s - - k - k - - s - s?? - |
k - s?? - s - - s?? k - s?? k s - - s?? | k - - k s - - - - k - - s - - s?? | k - - s?? - k s - - s?? k - s - s?? s?? | k - - k - - s - - k - - s - s s |
// B
k - - - s - - k - k - - s - s?? - | - - k - s - - k - - k - s - s s | k k - - s - s?? k - - k s?? - s - - | k - - k s - - - - k - - s - - s?? |
k - - s - - k - s - - k - s?? s - | - - k - s - - k - - k - s - s s | - k - k s - - - k - s?? - s - k - | k - - k - - s - - k - - s:0.125 s:0.125 s:0.125 s:0.125 s s |
// K
-:4 | -:4 | k - - - - - - - s - - - - - - - | s?? s?? k - s - k - s?? s?? k - s s s s |
// C
k - - - - - s?? - s - - s?? - - k - | k - - - - s?? - - s - - - k - s?? - | k - - - - - s?? - s - - s?? - - k - | k - - - s - s?? s?? - s?? k - s - - k |
k - s?? - s - - s?? k - s?? k s - - s?? | k - - s?? - k s - - s?? k - s - s?? s?? | k - - - s - s?? s?? - s?? k - s - - k | k - t - s - - k - l k - s - t l |
// D
k - - - s - - k - - k - s - - - | k k - - s - s?? k - - k s?? - s - - | k - - s?? - k s - - s?? k - s - s?? s?? | - k - k s - - - k - s?? - s - k - |
k - s?? - s - - s?? k - s?? k s - - s?? | k - - s - - k - s - - k - s?? s - | k - - - s - s?? s?? - s?? k - s - - k | k - - k - - s - - k - - s:0.125 s:0.125 s:0.125 s:0.125 s s |
// outro
k - - - s - - k - - k - s - - - | k - - - - - s?? - s - - s?? - - k - | k - - - - - - - s - - - - - - - | k+y:4 |

@hat drums kit=dnb len=0.25 vol=0.6
// intro
p - - p - - p - - p - - p - - p | - - p - - p - - p - - p - - p - | - p - - p - - p - - p - - p - - | p - - p - - p - - p - - p - - p |
p+h - h p h - p+h - h p h - p+h - h p | h - p+h - h p h - p+h - h p h - p+h - | h p h - p+h - h p h - p+h - h p h - | p+h - h p h - p+h - h p h - p+h - h p |
// A
p+h - h p h - p+h - h p h - p+h - h p | h - p+h - h p h - p+h - h p h - p+h - | h p h - p+h - h p h - p+h - h p h - | p+h - h p h - p+h - h p h - p+h - h p |
h - p+h - h p h - p+h - h p h - p+h - | h p h - p+h - h p h - p+h - h p h - | p+h - h p h - p+h - h p h - p+h - h p | h - p+h - h p h - p+h - h p h - p+h - |
// B
p+h - h p h - p+h - h p h - p+h - h p | h - p+h - h p h - p+h - h p h - p+h - | h p h - p+h - h p h - p+h - h p h - | p+h - h p h - p+h - h p h - p+h - h p |
h - p+h - h p h - p+h - h p h - p+h - | h p h - p+h - h p h - p+h - h p h - | p+h - h p h - p+h - h p h - p+h - h p | h - p+h - h p h - p+h - h p h - p+h - |
// K
p - - - - p - - - - p - - - - p | - - - - p - - - - p - - - - p - | - - - p - - - - p - - - - p - - | - - p - - - - p - - - - p - - - |
// C
p+h - h - h p h - h - p+h - h - h p | h - h - p+h - h - h p h - h - p+h - | h - h p h - h - p+h - h - h p h - | h - p+h - h - h p h - h - p+h - h - |
h p h - h - p+h - h - h p h - h - | p+h - h - h p h - h - p+h - h - h p | h - h - p+h - h - h p h - h - p+h - | h - h p h - h - p+h - h - h p h - |
// D
p+h - h p h - p+h - h p h - p+h - h p | h - p+h - h p h - p+h - h p h - p+h - | h p h - p+h - h p h - p+h - h p h - | p+h - h p h - p+h - h p h - p+h - h p |
h - p+h - h p h - p+h - h p h - p+h - | h p h - p+h - h p h - p+h - h p h - | p+h - h p h - p+h - h p h - p+h - h p | h - p+h - h p h - p+h - h p h - p+h - |
// outro
p - - p - - p - - p - - p - - p | - - p - - p - - p - - p - - p - | - p - - p - - p - - p - - p - - | -:4 |

@bell kalimba vol=0.6 rev=0.5 dly=0.3 pan=0.2
// intro
-:4 | -:2 E5:1 A5:1 | B5:3 -:1 | -:2 D5:1 G5:1 |
A5:1.5 F5:1.5 D5:1 | -:1 C6:1 A5:2 | E5:1 A5:1 B5:1.5 D6:0.5 | E6:2 G#5:1 B5:1 |
// A
E5:1.5 A5:1.5 C6:1 | B5:1 G5:1 E5:2 | -:1 D5:1 F5:1 A5:1 | C6:1.5 A5:0.5 E5:2 |
A5:1 C6:1 E6:1.5 C6:0.5 | D6:1.5 B5:1.5 G5:1 | A5:2 -:1 E5:0.5 G5:0.5 | A5:1 C6:1 E6:2 |
// B
F6:1 E6:1 D6:1 A5:1 | B5:1.5 D6:1.5 F6:1 | E6:2 C6:1 G5:1 | -:1 A5:1 C6:1 E6:1 |
F6:1.5 D6:0.5 A5:1 D6:1 | E6:1 G#5:1 B5:1 D6:1 | C6:1.5 E6:1.5 A6:1 | G6:1 E6:1 C#6:2 |
// K
D6:2 F6:2 | A6:3 -:1 | G6:1.5 D6:1.5 Bb5:1 | A5:2 D6:1 E6:1 |
// C
F6:1.5 D6:1.5 A5:1 | G5:1 C6:1 E6:2 | D6:1 F6:1 A6:1.5 F6:0.5 | E6:1.5 C#6:1.5 A5:1 |
D6:0.5 F6:0.5 A6:1 D6:0.5 F6:0.5 A6:1 | G6:1 E6:1 C6:1 G5:1 | Bb5:1 D6:1 G6:1.5 Bb6:0.5 | A6:1 G6:1 E6:1 C#6:1 |
// D
A5:0.5 C6:0.5 E6:1 G5:0.5 B5:0.5 D6:1 | F6:1 D6:0.5 A5:0.5 C6:1 E6:1 | E6:0.5 C6:0.5 A5:0.5 C6:0.5 D6:0.5 B5:0.5 G5:1 | A5:0.5 D6:0.5 F6:1 E6:0.5 G#6:0.5 B6:1 |
A6:1.5 E6:1.5 C6:1 | A5:0.5 C6:0.5 E6:0.5 A6:0.5 F6:1 C6:1 | D6:1 F6:0.5 A6:0.5 D7:1.5 A6:0.5 | G#6:1 E6:1 B5:1 E6:1 |
// outro
E5:1.5 A5:1.5 C6:1 | -:1 A5:1 E6:2 | B5:2 E5:2 | A5!:4 |

@ep epiano vol=0.38 rev=0.45 pan=-0.2
// intro
-:4 | -:4 | -:4 | -:4 |
D3+F3+A3+C4:4 | D3+F3+A3+C4:4 | D3+E3+A3+B3:4 | D3+E3+Ab3+B3:4 |
// A
E3+F3+A3+C4:1.5 E3+F3+A3+C4:2.5 | -:1 D3+E3+G3+B3:0.5 -:1 D3+E3+G3+B3:1 -:0.5 | D3+F3+A3+C4:1.5 D3+F3+A3+C4:2.5 | E3+G3+A3+C4:1.5 E3+G3+A3+C4:0.5 -:2 |
E3+F3+A3+C4:1.5 E3+F3+A3+C4:2.5 | D3+G3+B3:1.5 D3+G3+B3:0.5 -:1 D3+G3+B3:1 | E3+G3+A3+C4:0.75 E3+G3+A3+C4:0.75 E3+G3+A3+C4:1 -:0.5 E3+G3+A3+C4:1 | E3+G3+A3+C4:4 |
// B
D3+F3+A3+C4:1.5 D3+F3+A3+C4:0.5 -:1 D3+F3+A3+C4:1 | D3+F3+G3+B3:1.5 D3+F3+G3+B3:2.5 | -:1 E3+G3+B3+C4:0.5 -:1 E3+G3+B3+C4:1 -:0.5 | E3+G3+A3+C4:1.5 E3+G3+A3+C4:2.5 |
D3+F3+A3+C4:1.5 D3+F3+A3+C4:0.5 -:1 D3+F3+A3+C4:1 | D3+E3+Ab3+B3:0.75 D3+E3+Ab3+B3:0.75 D3+E3+Ab3+B3:1 -:0.5 D3+E3+Ab3+B3:1 | E3+G3+A3+C4:1.5 E3+G3+A3+C4:2.5 | E3+G3+A3+Db4!:4 |
// K
F3+A3+Bb3+D4:4 | F3+A3+Bb3+D4:4 | F3+G3+Bb3+D4:4 | E3+G3+A3+D4:4 |
// C
F3+A3+C4+D4:1.5 F3+A3+C4+D4:2.5 | E3+G3+C4:0.75 E3+G3+C4:0.75 E3+G3+C4:1 -:0.5 E3+G3+C4:1 | F3+A3+Bb3+D4:1.5 F3+A3+Bb3+D4:0.5 -:1 F3+A3+Bb3+D4:1 | E3+G3+A3+Db4:1.5 E3+G3+A3+Db4:0.5 -:2 |
D3+F3+A3+C4:1.5 D3+F3+A3+C4:2.5 | E3+G3+C4:0.75 E3+G3+C4:0.75 E3+G3+C4:1 -:0.5 E3+G3+C4:1 | F3+G3+Bb3+D4:1.5 F3+G3+Bb3+D4:0.5 -:1 F3+G3+Bb3+D4:1 | E3+G3+A3+Db4!:1 -:1 E3+G3+A3+Db4:0.5 E3+G3+A3+Db4:1.5 |
// D
E3+F3+A3+C4:0.75 E3+F3+A3+C4:0.75 E3+F3+A3+C4:1 -:0.5 D3+E3+G3+B3:1 | D3+F3+A3+C4:0.75 D3+F3+A3+C4:0.75 D3+F3+A3+C4:1 -:0.5 E3+G3+A3+C4:1 | E3+F3+A3+C4:1.5 E3+F3+A3+C4:0.5 -:1 D3+E3+G3+B3:1 | D3+F3+A3+C4:1.5 D3+F3+A3+C4:0.5 -:1 D3+E3+Ab3+B3:1 |
E3+G3+A3+C4:1.5 E3+G3+A3+C4:2.5 | -:1 E3+F3+A3+C4:0.5 -:1 E3+F3+A3+C4:1 -:0.5 | D3+F3+A3+C4:1.5 D3+F3+A3+C4:2.5 | D3+E3+Ab3+B3!:1.5 D3+E3+Ab3+B3:1.5 D3+E3+Ab3+B3:1 |
// outro
A3+C4+G4+B4:1.5 A3+C4+G4+B4:2.5 | A3+C4+E4+F4:4 | A3+C4+G4+B4!:4 | A3+C4+G4+B4!:4 |

@pad pad vol=0.24 rev=0.6 pan=0.2
// intro
F4+A4+E5:4 | F4+A4+E5:4 | E4+G4+D5:4 | E4+G4+D5:4 |
F4+C5+D5:4 | F4+C5+D5:4 | E4+A4+D5:4 | E4+Ab4+D5:4 |
// A
F4+A4+E5:4 | E4+G4+D5:4 | F4+C5+D5:4 | C4+G4+A4:4 |
E4+F4+A4:4 | D4+G4+B4:4 | C4+G4+A4:4 | C4+G4+A4:4 |
// B
D4+F4+C5:4 | F4+G4+B4:4 | E4+B4+C5:4 | C4+G4+A4:4 |
D4+F4+C5:4 | D4+E4+Ab4:4 | C4+G4+A4:4 | Db4+G4+A4:4 |
// K
D4+A4+Bb4:4 | D4+A4+Bb4:4 | F4+G4+Bb4:4 | D4+G4+A4:4 |
// C
D4+F4+C5:4 | E4+G4+C5:4 | D4+A4+Bb4:4 | Db4+G4+A4:4 |
D4+F4+C5:4 | E4+G4+C5:4 | F4+G4+Bb4:4 | Db4+G4+A4:4 |
// D
E4+F4+A4:2 D4+E4+G4:2 | C4+D4+F4:2 A3+C4+G4:2 | A3+E4+F4:2 G3+D4+E4:2 | C4+D4+F4:2 Ab3+D4+E4:2 |
A3+C4+G4:4 | A3+E4+F4:4 | C4+D4+F4:4 | Ab3+D4+E4:4 |
// outro
B3+C4+G4:4 | A3+E4+F4:4 | B3+C4+G4:4 | B3+C4+G4:4 |

@sub sub vol=0.55
// intro
-:4 | -:4 | -:4 | -:4 |
D1:4 | D1:4 | E1:4 | E1:4 |
// A
F1:2.5 F1:1.5 | E1:1.5 E1:1 E2:0.5 E1:1 | D1:2.5 D1:1.5 | A1:3 A1:1 |
F1:2.5 F1:1.5 | G1:1.5 G1:1 G2:0.5 G1:1 | -:0.5 A1:1.5 A2:2 | A1:4 |
// B
D1:1.5 D1:1 D2:0.5 D1:1 | G1:2.5 G1:1.5 | -:0.5 C2:1.5 C3:2 | A1:2.5 A1:1.5 |
D1:1.5 D1:1 D2:0.5 D1:1 | E1:2.5 E1:1.5 | A1:2.5 A1:0.5 A2:1 | A1:1.5 A1:1.5 A1:1 |
// K
Bb1:4 | Bb1:4 | G1:4 | A1:4 |
// C
D1:3 D1:1 | C2:2.5 C2:0.5 C3:1 | Bb1:3 Bb1:1 | A1:2.5 A1:1.5 |
D1:1.5 D1:1 D2:0.5 D1:1 | C2:2.5 C2:1.5 | -:0.5 G1:1.5 G2:2 | A1:1.5 A1:1.5 A1:1 |
// D
F1:2 E1:2 | D1:2 A1:2 | F1:2 E1:2 | D1:2 E1:2 |
A1:1.5 A1:1 A2:0.5 A1:1 | F1:2.5 F1:1.5 | -:0.5 D1:1.5 D2:2 | E1:1.5 E1:1.5 E1:1 |
// outro
A1:2.5 A1:1.5 | F1:4 | A1:4 | A1:4 |
`
});
