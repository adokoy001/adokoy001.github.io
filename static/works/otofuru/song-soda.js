/* 音ゲー「オトフル」の曲。フューチャーファンク（跳ねる低音、ブラスの合いの手、エレピの和音、スティールドラムの旋律）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'soda', title: 'シティライト・ソーダ', kind: 'フューチャーファンク', cat: 'グルーヴ', bpm: 118, meter: 4,
  melody: ['mel'], drums: 'drums', lyrics: null, extra: ['brs'], extraGrid: 0.5,
  preview: [16, 32],
  light: [[0,.2],[14,.3],[16,.8],[46,.8],[48,.5],[78,.6],[80,1],[112,.7],[128,.3]],
  sky: {a:['#0c0418','#200a3a','#3a1058','#0c0418'], b:['#ff5fa2','#ffb36a','#fff7a8','#5a2a8a'], glow:'#ffd86a', rain:'#7ae0ff', fall:0.9},
  text: `title シティライト・ソーダ
tempo 118
reverb 2.0
delay 0.75

// ---- エレピの和音
def cF = F3+A3+C4+E4:1.5 F3+A3+C4+E4:2.5
def cE = E3+G#3+B3+D4:1.5 E3+G#3+B3+D4:2.5
def cA = A3+C4+E4+G4:1.5 A3+C4+E4+G4:2.5
def cGC = G3+Bb3+D4+F4:2 G3+Bb3+C4+E4:2
def cD = D3+F3+A3+C4:1.5 D3+F3+A3+C4:2.5
def cG = D3+F3+G3+B3:1.5 D3+F3+G3+B3:2.5
def cC = C3+E3+G3+B3:1.5 C3+E3+G3+B3:2.5
def ccyc = $cF | $cE | $cA | $cGC |
// ---- ブラスの合いの手
def xF = -:1.5 A4+C5+E5:0.5 -:1.5 A4+C5+E5:0.5
def xE = -:1.5 G#4+B4+D5:0.5 -:1.5 G#4+B4+D5:0.5
def xA = -:1.5 G4+C5+E5:0.5 -:1.5 G4+C5+E5:0.5
def xGC = -:1.5 F4+Bb4+D5:0.5 -:1.5 E4+Bb4+C5:0.5
def xD = -:1.5 F4+A4+C5:0.5 -:1.5 F4+A4+C5:0.5
def xG = -:1.5 F4+B4+D5:0.5 -:1.5 F4+B4+D5:0.5
def xC = -:1.5 E4+G4+B4:0.5 -:1.5 E4+G4+B4:0.5
def xcyc = $xF | $xE | $xA | $xGC |
// ---- 低音（16分で跳ねる）
def fF = F2:0.5 F2:0.25 F3:0.25 -:0.5 F2:0.5 C3:0.5 Eb3:0.25 E3:0.25 F3:0.5 -:0.5
def fE = E2:0.5 E2:0.25 E3:0.25 -:0.5 E2:0.5 B2:0.5 D3:0.25 D#3:0.25 E3:0.5 -:0.5
def fA = A1:0.5 A1:0.25 A2:0.25 -:0.5 A1:0.5 E2:0.5 G2:0.25 G#2:0.25 A2:0.5 -:0.5
def fGC = G2:0.5 G2:0.25 G3:0.25 -:0.5 G2:0.5 C3:0.5 C3:0.25 E3:0.25 G3:0.5 -:0.5
def fD = D2:0.5 D2:0.25 D3:0.25 -:0.5 D2:0.5 A2:0.5 C3:0.25 C#3:0.25 D3:0.5 -:0.5
def fG = G1:0.5 G1:0.25 G2:0.25 -:0.5 G1:0.5 D2:0.5 F2:0.25 F#2:0.25 G2:0.5 -:0.5
def fC = C2:0.5 C2:0.25 C3:0.25 -:0.5 C2:0.5 G2:0.5 Bb2:0.25 B2:0.25 C3:0.5 -:0.5
def fcyc = $fF | $fE | $fA | $fGC |
// ---- ドラム（16分）
def v1 = k - h - k+c - h o k - h k k+c - h o
def vY = k+y - h - k+c - h o k - h k k+c - h o
def vF = k - h - k+c - h o k - s - s s t t
def vI = k - h - k - h - k - h - k - h o
// ---- 旋律
def mA = A5:0.5 C6:0.5 E6:1 D6:0.5 C6:0.5 A5:1 | G#5:0.5 B5:0.5 D6:1 C6:0.5 B5:0.5 G#5:1 | A5:0.5 C6:0.5 E6:0.5 G6:0.5 E6:1 C6:1 | Bb5:0.5 D6:0.5 F6:1 E6:0.5 C6:0.5 Bb5:1 | A5:0.5 C6:0.5 E6:1 F6:0.5 E6:0.5 C6:1 | B5:0.5 D6:0.5 E6:1 G#6:0.5 E6:0.5 D6:1 | C6:0.75 E6:0.75 A6:0.5 G6:0.75 E6:0.75 C6:0.5 | D6:1 Bb5:0.5 G5:0.5 C6:1 E6:1 |

// 前奏4｜A 8｜B 8｜A 8｜後奏4
@mel steeldrum vol=0.72 rev=0.3 dly=0.2
-:8 | A5:1 C6:1 E6:2 | Bb5:0.5 D6:0.5 F6:1 E6:1 G6:1 |
$mA
F6:1.5 D6:0.5 A5:1 D6:1 | F6:1.5 D6:0.5 B5:1 D6:1 | E6:1.5 C6:0.5 G5:1 C6:1 | E6:0.5 C6:0.5 A5:0.5 C6:0.5 E6:2 |
F6:1.5 D6:0.5 A5:1 F6:1 | E6:1.5 D6:0.5 B5:1 G#5:1 | A5:0.5 C6:0.5 E6:0.5 A6:0.5 G6:1 E6:1 | C6:0.5 E6:0.5 G6:1 Bb6:2 |
$mA
A5:1 C6:1 E6:2 | G#5:1 B5:1 E6:2 | A5:1 C6:1 E6:1 A6:1 | A6!:4 |

@ep epiano vol=0.42 rev=0.3 pan=-0.25
$ccyc
$ccyc $ccyc
$cD | $cG | $cC | $cF | $cD | $cE | $cA | A3+C4+E4+G4:2 G3+Bb3+C4+E4:2 |
$ccyc $ccyc
$cF | $cE | A3+C4+E4+G4:4 | A3+C4+E4+G4:4 |

@brs brass vol=0.34 rev=0.25 pan=0.25
-:16 |
$xcyc $xcyc
$xD | $xG | $xC | $xF | $xD | $xE | $xA | $xGC |
$xcyc $xcyc
$xF | $xE | -:1.5 G4+C5+E5:0.5 -:2 | G4+C5+E5!:4 |

@bass fmbass len=0.25 vol=0.55
$fcyc
$fcyc $fcyc
$fD | $fG | $fC | $fF | $fD | $fE | $fA | $fGC |
$fcyc $fcyc
$fF | $fE | $fA | A1:4 |

@drums drums len=0.25 vol=0.5
[$vI |]*3 $vF |
$vY | [$v1 |]*6 $vF |
$vY | [$v1 |]*6 $vF |
$vY | [$v1 |]*6 $vF |
$vY | $v1 | $v1 | k+y:4 |
`
});
