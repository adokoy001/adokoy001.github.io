/* 音ゲー「オトフル」の曲。ハウス（ゆったりした4つ打ち、裏で刻むエレピ、マリンバの旋律）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'pool', title: '午前二時のプール', kind: 'ハウス', cat: 'グルーヴ', bpm: 124, meter: 4,
  melody: ['mar'], drums: 'drums', lyrics: null, extra: ['ep'], extraGrid: 0.5,
  preview: [48, 32],
  light: [[0,.1],[14,.2],[16,.4],[46,.45],[48,.8],[80,.9],[82,.55],[110,.6],[112,.4],[128,.2]],
  sky: {a:['#020a14','#04182c','#062a44','#020a14'], b:['#0a4a7a','#1fa0c8','#b8fff0','#0a2f55'], glow:'#7af5e6', rain:'#4ab8ff', fall:0.7},
  text: `title 午前二時のプール
tempo 124
reverb 2.6
delay 0.75

// ---- エレピの刻み
def hD = D4+F4+A4+C5:0.75 D4+F4+A4+C5:0.75 D4+F4+A4+C5:0.5 -:0.5 D4+F4+A4+C5:0.75 D4+F4+A4+C5:0.75
def hG = D4+F4+G4+B4:0.75 D4+F4+G4+B4:0.75 D4+F4+G4+B4:0.5 -:0.5 D4+F4+G4+B4:0.75 D4+F4+G4+B4:0.75
def hC = C4+E4+G4+B4:0.75 C4+E4+G4+B4:0.75 C4+E4+G4+B4:0.5 -:0.5 C4+E4+G4+B4:0.75 C4+E4+G4+B4:0.75
def hA = C4+E4+G4+A4:0.75 C4+E4+G4+A4:0.75 C4+E4+G4+A4:0.5 -:0.5 C4+E4+G4+A4:0.75 C4+E4+G4+A4:0.75
def hF = C4+E4+F4+A4:0.75 C4+E4+F4+A4:0.75 C4+E4+F4+A4:0.5 -:0.5 C4+E4+F4+A4:0.75 C4+E4+F4+A4:0.75
def hE = D4+E4+G4+B4:0.75 D4+E4+G4+B4:0.75 D4+E4+G4+B4:0.5 -:0.5 D4+E4+G4+B4:0.75 D4+E4+G4+B4:0.75
def hcyc = $hD | $hG | $hC | $hA |
// ---- 低音
def gD = D2:0.75 D2:0.75 D3:0.5 -:0.5 D2:0.5 A2:0.5 D3:0.5
def gG = G1:0.75 G1:0.75 G2:0.5 -:0.5 G1:0.5 D2:0.5 G2:0.5
def gC = C2:0.75 C2:0.75 C3:0.5 -:0.5 C2:0.5 G2:0.5 C3:0.5
def gA = A1:0.75 A1:0.75 A2:0.5 -:0.5 A1:0.5 E2:0.5 A2:0.5
def gF = F1:0.75 F1:0.75 F2:0.5 -:0.5 F1:0.5 C2:0.5 F2:0.5
def gE = E1:0.75 E1:0.75 E2:0.5 -:0.5 E1:0.5 B1:0.5 E2:0.5
def gcyc = $gD | $gG | $gC | $gA |
// ---- ドラム（16分）
def u1 = k b o b k+c b o b k b o b k+c b o b
def uY = k+y b o b k+c b o b k b o b k+c b o b
def uI = k - o - k - o - k - o - k - o -
def uF = k b o b k+c b o b k b o b k+c s s s
// ---- 旋律
def mA = -:0.5 A5:0.5 C6:0.5 D6:1 C6:0.5 A5:1 | -:0.5 G5:0.5 B5:0.5 D6:1 B5:0.5 G5:1 | -:0.5 E5:0.5 G5:0.5 C6:1 E6:0.5 D6:1 | C6:1.5 A5:0.5 E5:2 | -:0.5 A5:0.5 C6:0.5 D6:1 F6:0.5 E6:1 | -:0.5 D6:0.5 F6:0.5 G6:1 F6:0.5 D6:1 | E6:0.5 G6:1 E6:0.5 C6:1 G5:1 |

// 前奏4｜A 8｜B 8｜A 8｜後奏4
@mar marimba vol=0.78 rev=0.35 dly=0.25
-:4 | -:2 D6:1 C6:1 | E6:2 C6:2 | A5:1 C6:1 E6:2 |
$mA A5:1 C6:0.5 E6:1.5 -:1 |
A5:1 C6:1 E6:1.5 C6:0.5 | G5:1 B5:1 D6:1.5 B5:0.5 | F5:0.5 A5:0.5 C6:0.5 D6:0.5 F6:1 D6:1 | D6:0.5 B5:1 G5:0.5 B5:2 |
A5:1 C6:1 E6:1.5 F6:0.5 | G6:1.5 E6:0.5 B5:1 D6:1 | F6:0.5 E6:0.5 D6:0.5 C6:0.5 A5:1 D6:1 | B5:0.5 D6:0.5 G6:1 F6:1 D6:1 |
$mA C6:1 E6:1 G6:2 |
D6:1 A5:1 F5:2 | D6:1 B5:1 G5:2 | E6:1 C6:1 G5:1 C6:1 | C6!:4 |

@ep epiano vol=0.42 rev=0.3 pan=-0.2
$hcyc
$hcyc $hcyc
$hF | $hE | $hD | $hG | $hF | $hE | $hD | $hG |
$hcyc $hcyc
D4+F4+A4+C5:4 | D4+F4+G4+B4:4 | C4+E4+G4+B4:4 | C4+E4+G4+B4:4 |

@pad pad vol=0.22 rev=0.6 pan=0.2
-:16 |
[D3+F3+A3:4 | D3+G3+B3:4 | E3+G3+C4:4 | E3+A3+C4:4 |]*2
F3+A3+C4:4 | E3+G3+B3:4 | D3+F3+A3:4 | D3+G3+B3:4 | F3+A3+C4:4 | E3+G3+B3:4 | D3+F3+A3:4 | D3+G3+B3:4 |
[D3+F3+A3:4 | D3+G3+B3:4 | E3+G3+C4:4 | E3+A3+C4:4 |]*2
D3+F3+A3:4 | D3+G3+B3:4 | E3+G3+C4:8 |

@bass bass vol=0.55
$gcyc
$gcyc $gcyc
$gF | $gE | $gD | $gG | $gF | $gE | $gD | $gG |
$gcyc $gcyc
D2:4 | G1:4 | C2:4 | C2:4 |

@drums drums len=0.25 vol=0.5
[$uI |]*3 $uF |
$uY | [$u1 |]*6 $uF |
$uY | [$u1 |]*6 $uF |
$uY | [$u1 |]*6 $uF |
$uI | $uI | $uI | k+y:4 |
`
});
