/* 音ゲー「オトフル」の曲。ドラムファンク（細かく組んだブレイクが主役。叩くのはドラム。3つ刻みのリムが、4拍子の上でずれていく）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'amadare', title: '雨だれポリリズム', kind: 'ドラムファンク', cat: 'ブレイク', bpm: 170, meter: 4,
  melody: ['brk'], drums: 'brk', lyrics: null, extra: ['bell'], extraGrid: 0.5,
  preview: [144, 32],
  light: [[0,.03],[30,.15],[32,.4],[62,.45],[64,.6],[94,.65],[96,.15],[110,.3],[112,.6],[142,.7],[144,1],[176,1],[178,.4],[192,.1]],
  sky: {a:['#04080a','#0a1a1e','#102c30','#04080a'], b:['#14464a','#4aa8a0','#e0fff0','#0e2e30'], glow:'#b0ffe8', rain:'#7ad8e8', fall:1.0},
  text: `title 雨だれポリリズム
tempo 170
reverb 3.0
delay 0.75

// ---- ブレイク（16分。kit=dnb）
def n1 = k - - - s - - k - - k - s - - -
def n2 = k - - k s - - - - k - - s - - s??
def n3 = k - - - s - - k - k - - s - s?? -
def n4 = - - k - s - - k - - k - s - s s
def n5 = k - - k - - s - - k - - s - s s
def n6 = k - - - - - - - s - - - - - - -
def n7 = k - - - - - k - s - - - - k - -
// ---- ハイハット（8分）と、3つ刻みのリム（3小節でひとまわり）
def hp1 = p+h - h p h - p+h - h p h - p+h - h p
def hp2 = h - p+h - h p h - p+h - h p h - p+h -
def hp3 = h p h - p+h - h p h - p+h - h p h -
// ---- 和音（2小節ずつ）
def eF = F3+A3+C4+E4:3 F3+A3+C4+E4:2.5 F3+A3+C4+E4:2.5
def eE = E3+G3+B3+D4:3 E3+G3+B3+D4:2.5 E3+G3+B3+D4:2.5
def eD = D3+F3+A3+C4:3 D3+F3+A3+C4:2.5 D3+F3+A3+C4:2.5
def eA = A3+C4+E4+G4:3 A3+C4+E4+G4:2.5 A3+C4+E4+G4:2.5
def ecyc = $eF | $eE | $eD | $eA |
def pcyc = F3+A3+C4+E4:8 | E3+G3+B3+D4:8 | D3+F3+A3+C4:8 | E3+A3+C4+G4:8 |
def bcyc = F1:3 F1:5 | E1:3 E1:5 | D1:3 D1:5 | A1:3 A1:5 |

// 前奏8｜A 8｜B 8｜静かな所 4｜A 8｜山 8｜後奏4
@brk drums kit=dnb len=0.25 vol=0.95
-:8 | $n6 | $n6 | $n6 | $n7 | $n6 | $n5 |
$n1 | $n2 | $n1 | $n3 | $n1 | $n2 | $n1 | $n5 |
$n3 | $n4 | $n1 | $n2 | $n3 | $n4 | $n3 | $n5 |
-:12 | $n5 |
$n1 | $n2 | $n1 | $n3 | $n1 | $n2 | $n1 | $n5 |
$n4 | $n3 | $n4 | $n5 | $n3 | $n4 | $n3 | $n5 |
$n1 | $n6 | $n6 | k+y:4 |

@hat drums kit=dnb len=0.25 vol=0.6 loop
$hp1 | $hp2 | $hp3 |

@bell kalimba len=0.5 vol=0.6 rev=0.5 dly=0.3 pan=0.2
-:32 |
E5:1.5 A5:1.5 C6:1 | -:4 | D5:1.5 G5:1.5 B5:1 | -:4 | C5:1.5 F5:1.5 A5:1 | -:4 | E5:1.5 G5:1.5 C6:1 | B5:2 A5:2 |
A5:1 C6:1 E6:2 | C6:1 A5:1 E5:2 | G5:1 B5:1 D6:2 | B5:1 G5:1 E5:2 | F5:1 A5:1 C6:2 | A5:1 F5:1 D5:2 | E5:1 G5:1 C6:1 E6:1 | D6:2 B5:2 |
E5:2 A5:2 | C6:2 E6:2 | D6:2 B5:2 | G5:4 |
E5:1.5 A5:1.5 C6:1 | -:4 | D5:1.5 G5:1.5 B5:1 | -:4 | C5:1.5 F5:1.5 A5:1 | -:4 | E5:1.5 G5:1.5 C6:1 | B5:2 A5:2 |
[E5 A5 C6 A5]*2 | [E5 A5 C6 E6]*2 | [D5 G5 B5 G5]*2 | [D5 G5 B5 D6]*2 | [C5 F5 A5 F5]*2 | [C5 F5 A5 C6]*2 | [E5 G5 C6 G5]*2 | E6:1 C6:1 G5:1 E5:1 |
E5:1.5 A5:1.5 C6:1 | -:4 | E5:2 A5:2 | A5!:4 |

@ep epiano vol=0.38 rev=0.45 pan=-0.2
-:16 | $eF | $eE |
$ecyc
$ecyc
F3+A3+C4+E4:8 | E3+G3+B3+D4:8 |
$ecyc
$ecyc
$eF | A3+C4+E4+G4:8 |

@pad pad vol=0.24 rev=0.6 pan=0.2
$pcyc
$pcyc $pcyc
F3+A3+C4+E4:8 | E3+G3+B3+D4:8 |
$pcyc $pcyc
F3+A3+C4+E4:8 | E3+A3+C4+G4:8 |

@sub sub vol=0.55
-:16 | F1:8 | E1:8 |
$bcyc
$bcyc
F1:8 | E1:8 |
$bcyc
$bcyc
F1:8 | A1:8 |
`
});
