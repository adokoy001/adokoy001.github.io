/* 音ゲー「オトフル」の曲。アートコア（速いピアノの旋律、弦、やわらかいブレイク）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'garasu', title: '硝子の雨', kind: 'アートコア', cat: 'アートコア', bpm: 178, meter: 4,
  melody: ['pno'], drums: 'drums', lyrics: null, extra: ['lh'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.05],[16,.2],[44,.3],[48,.5],[76,.6],[80,1],[110,1],[114,.25],[126,.3],[128,1],[160,1],[176,.55]],
  sky: {a:['#05080f','#0b1626','#14283a','#05080f'], b:['#1a3a5c','#3f7fa8','#cfeaf5','#1c3346'], glow:'#bfe9ff', rain:'#8fd0ff', fall:1.3},
  text: `title 硝子の雨
tempo 178
reverb 2.8
delay 0.75

// ---- 左手（8分の分散和音）
def lAm = A2 E3 A3 C4 E4 C4 A3 E3
def lF = F2 C3 F3 A3 C4 A3 F3 C3
def lC = C3 G3 C4 E4 G4 E4 C4 G3
def lG = G2 D3 G3 B3 D4 B3 G3 D3
def lEm = E2 B2 E3 G3 B3 G3 E3 B2
def lE = E2 B2 E3 G#3 B3 G#3 E3 B2
// ---- 弦
def sAm = A3+C4+E4:4
def sF = F3+A3+C4:4
def sC = G3+C4+E4:4
def sG = G3+B3+D4:4
def sEm = G3+B3+E4:4
def sE = G#3+B3+E4:4
// ---- 低音
def bA = A1:1.5 A1:1.5 A1:1
def bF = F1:1.5 F1:1.5 F1:1
def bG = G1:1.5 G1:1.5 G1:1
def bE = E1:1.5 E1:1.5 E1:1
// ---- ドラム（16分。kit=dnb）
def k1 = k - h - s - h h - h k - s - h -
def k2 = k - h - s - h s?? - h k - s - h h
def kY = k+y - h - s - h h - h k - s - h -
def kF = k - h - s - h - k - k - s s?? s s
def kH = k - - - h - - - s - - - h - h -
def kT = - - h - - - h - - - h - - - h h
def kA = $kY | $k2 | $k1 | $k2 | $k1 | $k2 | $k1 | $kF |
// ---- サビの旋律（はじめの6小節）
def cM = C6:1.5 A5:0.5 C6:0.5 D6:0.5 E6:1 | D6:1.5 B5:0.5 D6:0.5 E6:0.5 G6:1 | E6:1 B5:0.5 E6:0.5 G6:1 E6:1 | A6:1.5 G6:0.5 E6:1 C6:1 | C6:1.5 A5:0.5 C6:0.5 D6:0.5 E6:1 | D6:1.5 B5:0.5 D6:0.5 G6:0.5 B6:1 |

// 前奏4｜A 8｜B 8｜サビ 8｜静かな所 4｜サビ 8｜後奏4
@pno piano vol=0.78 rev=0.4 dly=0.15
E5:1 A5:1 C6:1 B5:1 | A5:2 F5:1 A5:1 | G5:1 C6:1 E6:1 D6:1 | B5:3 -:1 |
E5:0.5 A5:0.5 C6:1 B5:0.5 A5:0.5 E5:1 | F5:0.5 A5:0.5 C6:1 A5:0.5 G5:0.5 F5:1 | E5:0.5 G5:0.5 C6:1 D6:0.5 C6:0.5 G5:1 | D5:0.5 G5:0.5 B5:1 D6:2 |
E5:0.5 A5:0.5 C6:1 B5:0.5 A5:0.5 E5:1 | F5:0.5 A5:0.5 C6:1 E6:0.5 D6:0.5 C6:1 | D6:0.5 B5:0.5 G5:1 B5:0.5 D6:0.5 G6:1 | E6:1.5 D6:0.5 B5:1 G#5:1 |
A5:1.5 C6:0.5 F6:2 | G5:1.5 B5:0.5 D6:2 | G5:1 B5:1 E6:1 D6:1 | C6:2 A5:1 E5:1 |
A5:1.5 C6:0.5 F6:1 E6:1 | D6:1.5 B5:0.5 G6:2 | E6:0.5 D6:0.5 B5:0.5 G#5:0.5 E6:0.5 D6:0.5 B5:0.5 G#5:0.5 | E5:0.25 G#5:0.25 B5:0.25 E6:0.25 G#5:0.25 B5:0.25 E6:0.25 G#6:0.25 B5:0.5 E6:0.5 G#6:1 |
$cM A6:0.5 E6:0.5 C6:0.5 A5:0.5 A6:0.5 E6:0.5 C6:0.5 A5:0.5 | G#5:0.5 B5:0.5 E6:0.5 G#6:0.5 E6:2 |
E5:2 C5:2 | A4:2 C5:2 | G4:2 E5:2 | D5:1 G5:1 B5:1 D6:1 |
$cM A6:0.5 E6:0.5 C6:0.5 A5:0.5 A6:0.5 E6:0.5 C6:0.5 A5:0.5 | A5:1 C6:1 E6:1 A6:1 |
A5:1 E5:1 C6:2 | A5:1 F5:1 C6:2 | B5:1 G5:1 D6:2 | A5!:4 |

@lh piano len=0.5 vol=0.36 rev=0.35 pan=-0.2
-:16 |
$lAm | $lF | $lC | $lG | $lAm | $lF | $lG | $lE |
$lF | $lG | $lEm | $lAm | $lF | $lG | $lE | $lE |
$lF | $lG | $lEm | $lAm | $lF | $lG | $lAm | $lE |
A2+E3+A3:4 | F2+C3+F3:4 | C3+G3+C4:4 | G2+D3+G3:4 |
$lF | $lG | $lEm | $lAm | $lF | $lG | $lAm | $lAm |
A2+E3+A3:4 | F2+C3+F3:4 | G2+D3+G3:4 | A2+E3+A3:4 |

@str strings vol=0.3 rev=0.55 pan=0.2
$sAm | $sF | $sC | $sG |
$sAm | $sF | $sC | $sG | $sAm | $sF | $sG | $sE |
$sF | $sG | $sEm | $sAm | $sF | $sG | $sE | $sE |
$sF | $sG | $sEm | $sAm | $sF | $sG | $sAm | $sE |
$sAm | $sF | $sC | $sG |
$sF | $sG | $sEm | $sAm | $sF | $sG | $sAm | $sAm |
$sAm | $sF | $sG | $sAm |

@vln violins vol=0.24 rev=0.5 pan=0.3
-:16 | -:32 |
A4:4 | B4:4 | B4:4 | C5:4 | C5:4 | D5:4 | E5:4 | E5:2 G#5:2 |
C5:4 | D5:4 | B4:4 | C5:4 | C5:4 | D5:4 | E5:4 | E5:2 G#5:2 |
-:16 |
C5:4 | D5:4 | B4:4 | C5:4 | C5:4 | D5:4 | E5:4 | E5:4 |
E5:4 | F5:4 | D5:4 | E5:4 |

@bass sub vol=0.55
-:16 |
A1:4 | F1:4 | C2:4 | G1:4 | A1:4 | F1:4 | G1:4 | E1:4 |
$bF | $bG | $bE | $bA | $bF | $bG | $bE | E1:2 E1:1 E1:1 |
$bF | $bG | $bE | $bA | $bF | $bG | $bA | $bE |
A1:4 | F1:4 | C2:4 | G1:4 |
$bF | $bG | $bE | $bA | $bF | $bG | $bA | $bA |
A1:4 | F1:4 | G1:4 | A1:4 |

@drums drums kit=dnb len=0.25 vol=0.9
-:8 | $kT | $kT |
[$kH |]*7 $kF |
$kA
$kA
[$kT |]*3 $kF |
$kA
k+y:4 | -:4 | -:4 | k+y:4 |
`
});
