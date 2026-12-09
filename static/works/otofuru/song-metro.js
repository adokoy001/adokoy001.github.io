/* 音ゲー「オトフル」の曲。ブレイクコア（とても速い、刻んで並べかえたドラムが主役。叩くのはドラム。拍を刻む木の音が、ときどきつまずく。途中で急に短3度あがる）。このゲームのために書いたもの。src/songs/metro.py から作る */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: "metro", title: "こわれたメトロノーム", kind: "ブレイクコア", cat: "ブレイク", bpm: 200, meter: 4,
  melody: ["brk"], drums: "brk", lyrics: null, extra: ["lead"], extraGrid: 1,
  preview: [80, 32],
  light: [[0, 0.05], [14, 0.2], [16, 0.45], [46, 0.5], [48, 0.3], [78, 0.5], [80, 1], [110, 0.9], [114, 0.1], [126, 0.3], [128, 0.6], [158, 0.7], [160, 1], [190, 1], [200, 0.6], [208, 0.2]],
  sky: {"a": ["#0a0a0a", "#1a1a1a", "#2a2a2a", "#0a0a0a"], "b": ["#3a3a3a", "#ff3a3a", "#ffffff", "#1a1a1a"], "glow": "#ffffff", "rain": "#ff4a4a", "fall": 2.2},
  text: `title こわれたメトロノーム
tempo 200
reverb 1.6
delay 0.5

// intro 4｜A 8｜B 8｜C 8｜K 4｜D 8｜C2 8｜end 4
@brk drums len=0.25 vol=0.56 drive=0.3
// intro
k - - - - - - - s - - - - - - - | k - - - - - - - s - - - - - - - | k - - - - - k - s - - - - k - - | k - s - k - s - k k s s t t l l |
// A
k - - - s - - - k - k - s - - - | k - k - s - - s?? - s?? k k s - - - | k - - - s - - - k - k - s - - - | k - k - s - - s?? - s?? k - - - s - |
k - k - s - - s?? - s?? k k s - - - | k - k - s - - s?? - s?? k - - s - s | k - - k s - k - - k s - k - s s | k - s - k - s - k k s s t t l l |
// B
k - - - - - k - s - - - - k - - | k - - k - - - s?? s - - s?? - k s - | k - - - - - k - s - - - - k - - | k - s - -:1 - - k s s - s - |
k - - - - - k - s - - - - k - - | k - - k - - - s?? s - - s?? - k s - | k k k k s - - - k k k k s - s - | s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s s s s s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 k - s - |
// C
k - k - s - - s?? - s?? k k s - - - | k - - k s - k - - k s - k - s s | k - - s - - k - - s - - k - s - | s s s s k - s - s s s s k - s - |
k - - s - - k s - - k - s - k - | k - s k - s k - s k - s k s s s | k - s s - s k - s s - s k k s - | k - s - - s k - s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 k - s s |
// K
k+y:4 | -:4 | k k k k s - - - k k k k s - s - | s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s s s s s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 k - s - |
// D
k - - s - - k - - s - - k - s - | k - - s - - k s - - k - s - k - | k - - s - - k - - s - - k - s - | k - t t s - l l k - t - s l l l |
k - s k - s k - s k - s k s s s | k - - s - - k - - s - - k - s - | k:0.125 k:0.125 k:0.125 k:0.125 s - k:0.125 k:0.125 k:0.125 k:0.125 s - k - s - s s s s | k - s - k - s - k k s s t t l l |
// C2
k+y - - k+y - - k+y - k - s - s s s s | k - - k s - k - - k s - k - s s | k - k - s - - s?? - s?? k k s - - - | s s s s k - s - s s s s k - s - |
k - k - s - - s?? - s?? k - - s - s | k - s k - s k - s k - s k s s s | k - s s - s k - s s - s k k s - | k - s - - s k - s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 s:0.125 k - s s |
// end
k - k - s - - s?? - s?? k k s - - - | k - - - - - k - s - - - - k - - | k - - - - - - - s - - - - - - - | k+y:4 |

@hat drums len=0.25 vol=0.34
// intro
w - - - w - - - w - - - w - - - | w - - - w - - - w - - - w - - - | w - - w - - w - - - w w - w - - | w - w - - w - - w - - w - w w w |
// A
z - z - z - z - z - z - z - z - | z - z - z - z - z - z - z - z - | z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - |
z - z - z - z - z - z - z - z - | z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - | - - o - - - o - - - o - - - o - |
// B
h - - - h - - - h - - - h - - - | h - - - h - - - h - - - h - - - | h - - - h - - - h - - - h - - - | w - - - w - - - w - - - w - - - |
h - - - h - - - h - - - h - - - | h - - - h - - - h - - - h - - - | w - - w - - w - - - w w - w - - | w - w - - w - - w - - w - w w w |
// C
z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - | z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - |
z - z - z - z - z - z - z - z - | z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - | -:4 |
// K
-:4 | w - - - w - - - w - - - w - - - | w - - w - - w - - - w w - w - - | w - w - - w - - w - - w - w w w |
// D
- - o - - - o - - - o - - - o - | - - o - - - o - - - o - - - o - | z - z - z - z - z - z - z - z - | z - z - z - z - z - z - z - z - |
- - o - - - o - - - o - - - o - | - - o - - - o - - - o - - - o - | z - z - z - z - z - z - z - z - | -:4 |
// C2
z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - | z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - |
z - z - z - z - z - z - z - z - | z - z - z - z - z - z - z - z - | - - o - - - o - - - o - - - o - | -:4 |
// end
z - z - z - z - z - z - z - z - | w - - - w - - - w - - - w - - - | w - - w - - w - - - w w - w - - | -:4 |

@lead pulse vol=0.36 rev=0.25 dly=0.25
// intro
A5:4 | E5:4 | A5:2 C6:2 | E6:1 D6:1 B5:1 G#5:1 |
// A
A5:1.5 C6:1.5 E6:1 | F6:2 C6:1 A5:1 | G5:1 C6:1 E6:1.5 D6:0.5 | D6:2 B5:2 |
A5:1 E6:1 C6:1 A6:1 | A6:1.5 F6:1.5 C6:1 | D6:1 F6:1 A6:2 | G#6:1 E6:1 B5:1 E6:1 |
// B
C6:3 A5:1 | B5:2 D6:2 | E6:1.5 G6:1.5 B6:1 | A6:2 E6:1 C6:1 |
F6:1 E6:1 C6:2 | D6:1 G6:1 B6:1 G6:1 | G#6:2 B6:2 | E6:1 G#6:1 B6:2 |
// C
A6:1 E6:1 G6:1 D6:1 | F6:1 C6:1 E6:1 B5:1 | A5:0.5 C6:0.5 E6:1 G5:0.5 B5:0.5 D6:1 | F5:0.5 A5:0.5 C6:1 E6:0.5 G#6:0.5 B6:1 |
A6:1.5 F6:1.5 D6:1 | C6:1 F6:1 A6:1 C7:1 | B6:1.5 G6:1.5 D6:1 | E6:0.5 G#6:0.5 B6:0.5 G#6:0.5 E6:1 B5:1 |
// K
A6:4 | -:4 | E6:2 C6:2 | A5:1 B5:1 D6:1 G6:1 |
// D
C6:1.5 Eb6:1.5 G6:1 | Ab6:2 Eb6:1 C6:1 | Bb5:1 Eb6:1 G6:1.5 F6:0.5 | F6:2 D6:2 |
C6:0.5 Eb6:0.5 G6:1 Eb6:0.5 G6:0.5 C7:1 | C7:1.5 Ab6:1.5 Eb6:1 | F6:0.5 Ab6:0.5 C7:1 Ab6:1 F6:1 | B6:1 G6:1 D6:1 G6:1 |
// C2
C7:1 G6:1 Bb6:1 F6:1 | Ab6:1 Eb6:1 G6:1 D6:1 | C6:0.5 Eb6:0.5 G6:1 Bb5:0.5 D6:0.5 F6:1 | Ab5:0.5 C6:0.5 Eb6:1 G6:0.5 B6:0.5 D7:1 |
C7:1.5 Ab6:1.5 F6:1 | Eb6:1 Ab6:1 C7:1 Ab6:1 | D7:1.5 Bb6:1.5 F6:1 | G6:0.5 B6:0.5 D7:0.5 B6:0.5 G6:1 D7:1 |
// end
C6:1 Eb6:1 G6:1 C7:1 | C7:4 | -:4 | C6!:4 |

@pad strings vol=0.3 rev=0.5 pan=0.2
// intro
A3+C4+E4:4 | A3+C4+E4:4 | A3+C4+E4:4 | Ab3+D4+E4:4 |
// A
A3+C4+E4:4 | A3+C4+F4:4 | G3+C4+E4:4 | G3+B3+D4:4 |
A3+C4+E4:4 | A3+C4+F4:4 | A3+D4+F4:4 | Ab3+B3+E4:4 |
// B
A3+C4+F4:4 | B3+D4+G4:4 | B3+E4+G4:4 | C4+E4+A4:4 |
C4+F4+A4:4 | B3+D4+G4:4 | D4+E4+Ab4:4 | D4+E4+Ab4:4 |
// C
C4+E4+A4:2 B3+D4+G4:2 | A3+C4+F4:2 Ab3+B3+E4:2 | A3+C4+E4:2 G3+B3+D4:2 | A3+C4+F4:2 Ab3+B3+E4:2 |
A3+D4+F4:4 | A3+C4+F4:4 | B3+D4+G4:4 | D4+E4+Ab4:4 |
// K
C4+E4+A4:4 | -:4 | -:4 | B3+F4+G4:4 |
// D
C4+Eb4+G4:4 | C4+Eb4+Ab4:4 | Bb3+Eb4+G4:4 | Bb3+D4+F4:4 |
C4+Eb4+G4:4 | C4+Eb4+Ab4:4 | C4+F4+Ab4:4 | B3+D4+G4:4 |
// C2
C4+Eb4+G4:2 Bb3+D4+F4:2 | Ab3+C4+Eb4:2 G3+B3+D4:2 | G3+C4+Eb4:2 Bb3+D4+F4:2 | Ab3+C4+Eb4:2 G3+B3+D4:2 |
Ab3+C4+F4:4 | Ab3+C4+Eb4:4 | Bb3+D4+F4:4 | G3+B3+F4:4 |
// end
G3+C4+Eb4:4 | G3+C4+Eb4:4 | -:4 | G3+C4+Eb4!:4 |

@bass reese vol=0.75 cut=800
-:16 |
// A
A1:4 | F1:4 | C2:2.5 C2:1.5 | G1:1.5 G1:1 G2:0.5 G1:1 |
A1:4 | F1:2.5 F1:1.5 | D2:1.5 D2:1 D3:0.5 D2:1 | E1:1.5 E1:1.5 E1:1 |
// B
F1:3 F1:1 | G1:2.5 G1:0.5 G2:1 | E1:3 E1:1 | A1:2.5 A1:0.5 A2:1 |
F1:3 F1:1 | G1:2.5 G1:0.5 G2:1 | E1:4 | E1:4 |
// C
A1:2 G1:2 | F1:2 E1:2 | A1:2 G1:2 | F1:2 E1:2 |
D2:1.5 D2:1 D3:0.5 D2:1 | F1:2.5 F1:1.5 | G1:1.5 G1:1 G2:0.5 G1:1 | E1:1.5 E1:1.5 E1:1 |
// K
A1:4 | -:4 | -:4 | -:4 |
// D
C2:1.5 C2:1.5 C2:1 | Ab1:1.5 Ab1:1 Ab2:0.5 Ab1:1 | Eb2:1.5 Eb2:1.5 Eb2:1 | Bb1:2.5 Bb1:1.5 |
C2:1.5 C2:1.5 C2:1 | Ab1:1.5 Ab1:1 Ab2:0.5 Ab1:1 | F1:2.5 F1:1.5 | G1:1.5 G1:1.5 G1:1 |
// C2
C2:2 Bb1:2 | Ab1:2 G1:2 | C2:2 Bb1:2 | Ab1:2 G1:2 |
F1:1.5 F1:1 F2:0.5 F1:1 | Ab1:2.5 Ab1:1.5 | Bb1:1.5 Bb1:1 Bb2:0.5 Bb1:1 | G1:1.5 G1:1.5 G1:1 |
// end
C2:4 | C2:4 | -:4 | C2:4 |
`
});
