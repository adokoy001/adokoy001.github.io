/* 音ゲー「オトフル」の曲。アートコア（ニ短調。ピアノの速い分散和音、バイオリン、強めのブレイク）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'aster', title: 'アステリズム', kind: 'アートコア', cat: 'アートコア', bpm: 186, meter: 4,
  melody: ['pno'], drums: 'drums', lyrics: null, extra: ['lh'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.05],[16,.2],[46,.35],[48,.45],[78,.6],[80,1],[110,1],[114,.2],[126,.3],[128,1],[160,1],[176,.5]],
  sky: {a:['#07051a','#120b33','#1f1450','#07051a'], b:['#241a6a','#5a3fc0','#f3c6ff','#2a1a55'], glow:'#e6b8ff', rain:'#9fb4ff', fall:1.5},
  text: `title アステリズム
tempo 186
reverb 2.6
delay 0.75

// ---- 左手（8分の分散和音）
def lDm = D3 A3 D4 F4 A4 F4 D4 A3
def lBb = Bb2 F3 Bb3 D4 F4 D4 Bb3 F3
def lF = F2 C3 F3 A3 C4 A3 F3 C3
def lC = C3 G3 C4 E4 G4 E4 C4 G3
def lGm = G2 D3 G3 Bb3 D4 Bb3 G3 D3
def lA = A2 E3 A3 C#4 E4 C#4 A3 E3
def lAm = A2 E3 A3 C4 E4 C4 A3 E3
// ---- 弦
def sDm = A3+D4+F4:4
def sBb = Bb3+D4+F4:4
def sF = A3+C4+F4:4
def sC = G3+C4+E4:4
def sGm = G3+Bb3+D4:4
def sA = A3+C#4+E4:4
def sAm = A3+C4+E4:4
// ---- 低音（8分）
def bD = D2 D2 D3 D2 D2 D2 D3 D2
def bBb = Bb1 Bb1 Bb2 Bb1 Bb1 Bb1 Bb2 Bb1
def bF = F1 F1 F2 F1 F1 F1 F2 F1
def bC = C2 C2 C3 C2 C2 C2 C3 C2
def bG = G1 G1 G2 G1 G1 G1 G2 G1
def bA = A1 A1 A2 A1 A1 A1 A2 A1
// ---- ドラム（16分）
def a1 = k - h - s - h - h k k - s - h -
def a2 = k - h k s - h - h - k - s - s?? s??
def aY = k+y - h - s - h - h k k - s - h -
def aF = s - s - s s - s s s s s t t l l
def aI = k - - - - - - - k - - - - - h h
def aA = $aY | $a2 | $a1 | $a2 | $a1 | $a2 | $a1 | $aF |
// ---- サビの旋律（はじめの6小節）
def cM = F6:1.5 D6:0.5 F6:0.5 G6:0.5 A6:1 | G6:1.5 E6:0.5 C6:1 E6:1 | E6:1 C6:0.5 E6:0.5 A6:1 G6:1 | F6:1.5 E6:0.5 D6:2 | F6:1.5 D6:0.5 F6:0.5 G6:0.5 A6:1 | G6:1 E6:0.5 G6:0.5 Bb6:1 A6:1 |

// 前奏4｜A 8｜B 8｜サビ 8｜静かな所 4｜サビ 8｜後奏4
@pno piano vol=0.78 rev=0.4 dly=0.15
D5:0.5 A5:0.5 D6:0.5 A5:0.5 F5:0.5 A5:0.5 D6:0.5 F6:0.5 | D5:0.5 Bb5:0.5 D6:0.5 Bb5:0.5 F5:0.5 Bb5:0.5 D6:0.5 F6:0.5 | C5:0.5 A5:0.5 C6:0.5 A5:0.5 F5:0.5 A5:0.5 C6:0.5 F6:0.5 | C6:0.5 G5:0.5 E5:0.5 G5:0.5 C6:1 E6:1 |
F5:1 E5:0.5 D5:0.5 A5:1.5 F5:0.5 | D5:1 F5:0.5 Bb5:0.5 A5:1.5 F5:0.5 | C6:1 A5:0.5 F5:0.5 A5:1 C6:1 | G5:1.5 E5:0.5 C5:1 E5:1 |
F5:1 E5:0.5 D5:0.5 A5:1.5 D6:0.5 | D6:1 Bb5:0.5 F5:0.5 Bb5:1 D6:1 | Bb5:0.5 D6:0.5 G6:1 F6:0.5 D6:0.5 Bb5:1 | A5:0.5 C#6:0.5 E6:1 A6:2 |
D6:1.5 Bb5:0.5 G5:2 | F5:0.5 A5:0.5 D6:1 A5:2 | D6:1.5 Bb5:0.5 F5:2 | A5:0.5 C6:0.5 F6:1 C6:2 |
G6:1 F6:0.5 D6:0.5 Bb5:1 G5:1 | A5:1 F5:0.5 A5:0.5 D6:1 F6:1 | E6:0.5 C#6:0.5 A5:0.5 E5:0.5 E6:0.5 C#6:0.5 A5:0.5 E5:0.5 | A4:0.25 C#5:0.25 E5:0.25 A5:0.25 C#5:0.25 E5:0.25 A5:0.25 C#6:0.25 E5:0.25 A5:0.25 C#6:0.25 E6:0.25 A6:1 |
$cM A6:0.5 F6:0.5 D6:0.5 A5:0.5 D6:0.5 F6:0.5 A6:1 | A6:1 G6:0.5 F6:0.5 E6:2 |
D5:2 F5:2 | E5:2 G5:2 | F5:2 A5:2 | E5:1 A5:1 C#6:2 |
$cM A6:0.5 F6:0.5 D6:0.5 A5:0.5 D6:0.5 F6:0.5 A6:1 | D6:1 F6:1 A6:2 |
D6:1 A5:1 F5:1 D5:1 | D6:1 Bb5:1 F5:1 D5:1 | E6:1 C6:1 G5:1 E5:1 | D5!:4 |

@lh piano len=0.5 vol=0.36 rev=0.35 pan=-0.2
$lDm | $lBb | $lF | $lC |
$lDm | $lBb | $lF | $lC | $lDm | $lBb | $lGm | $lA |
$lGm | $lDm | $lBb | $lF | $lGm | $lDm | $lA | $lA |
$lBb | $lC | $lAm | $lDm | $lBb | $lC | $lDm | $lA |
Bb2+F3+Bb3:4 | C3+G3+C4:4 | D3+A3+D4:4 | A2+E3+A3:4 |
$lBb | $lC | $lAm | $lDm | $lBb | $lC | $lDm | $lDm |
D3+A3+D4:4 | Bb2+F3+Bb3:4 | C3+G3+C4:4 | D3+A3+D4:4 |

@str strings vol=0.3 rev=0.55 pan=0.2
-:16 |
$sDm | $sBb | $sF | $sC | $sDm | $sBb | $sGm | $sA |
$sGm | $sDm | $sBb | $sF | $sGm | $sDm | $sA | $sA |
$sBb | $sC | $sAm | $sDm | $sBb | $sC | $sDm | $sA |
$sBb | $sC | $sDm | $sA |
$sBb | $sC | $sAm | $sDm | $sBb | $sC | $sDm | $sDm |
$sDm | $sBb | $sC | $sDm |

@vln violin vol=0.34 rev=0.5 pan=0.3
-:16 | -:32 |
Bb4:4 | A4:4 | Bb4:4 | C5:4 | D5:4 | F5:4 | E5:4 | E5:2 A5:2 |
D5:4 | E5:4 | E5:4 | F5:4 | D5:4 | E5:4 | F5:4 | E5:4 |
F4:4 | G4:4 | A4:4 | A4:2 C#5:2 |
D5:4 | E5:4 | E5:4 | F5:4 | D5:4 | E5:4 | F5:4 | F5:4 |
F5:4 | F5:4 | E5:4 | D5:4 |

@bass bass len=0.5 vol=0.5
-:16 |
D2:4 | Bb1:4 | F1:4 | C2:4 | D2:4 | Bb1:4 | G1:4 | A1:4 |
$bG | $bD | $bBb | $bF | $bG | $bD | $bA | $bA |
$bBb | $bC | $bA | $bD | $bBb | $bC | $bD | $bA |
Bb1:4 | C2:4 | D2:4 | A1:4 |
$bBb | $bC | $bA | $bD | $bBb | $bC | $bD | $bD |
D2:4 | Bb1:4 | C2:4 | D2:4 |

@drums drums len=0.25 vol=0.5
[$aI |]*3 $aF |
[$aI |]*7 $aF |
$aA
$aA
-:12 | $aF |
$aA
k+y:4 | -:4 | -:4 | k+y:4 |
`
});
