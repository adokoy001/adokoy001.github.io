/* 音ゲー「オトフル」の曲 5。歌のないリキッド・ドラムンベース（ピアノの旋律、エレピの和音、うねる低音、やわらかいブレイク） */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'minamo', title: 'ミナモ・ループ', kind: 'リキッド・ドラムンベース', cat: 'ブレイク', bpm: 174, meter: 4,
  melody: ['pno'], drums: 'drums', lyrics: null, extra: ['ep'],
  preview: [128, 32],
  light: [[0,.05],[28,.1],[36,.55],[92,.6],[100,.2],[124,.25],[132,1],[192,1]],
  sky: {a:['#031018','#06202e','#0a3040','#031018'], b:['#0b4a6a','#1f8f9a','#8ff0d8','#0d3a4a'], glow:'#8ff0d8', rain:'#5cc8ff', fall:0.8},
  text: `title ミナモ・ループ
tempo 174
reverb 3.0
delay 0.75

// ---- 和音（2小節ずつ：Fmaj7 → G6 → Am7 → Em7）
def eF = F3+A3+C4+E4:3 F3+A3+C4+E4:2.5 F3+A3+C4+E4:2.5
def eG = G3+B3+D4+E4:3 G3+B3+D4+E4:2.5 G3+B3+D4+E4:2.5
def eA = A3+C4+E4+G4:3 A3+C4+E4+G4:2.5 A3+C4+E4+G4:2.5
def eE = E3+G3+B3+D4:3 E3+G3+B3+D4:2.5 E3+G3+B3+D4:2.5
def ecyc = $eF | $eG | $eA | $eE |
def pcyc = F3+A3+C4+E4:8 | G3+B3+D4+E4:8 | A3+C4+E4+G4:8 | E3+G3+B3+D4:8 |
// ---- 低音（2小節ずつ）
def bF = F1:2.5 F1:1.5 -:0.5 F1:1.5 F2:2
def bG = G1:2.5 G1:1.5 -:0.5 G1:1.5 G2:2
def bA = A1:2.5 A1:1.5 -:0.5 A1:1.5 A2:2
def bE = E1:2.5 E1:1.5 -:0.5 E1:1.5 E2:2
def bcyc = $bF | $bG | $bA | $bE |
// ---- 旋律（8小節ずつ。終わりの小節は、あとで足す）
def m1 = A4:1.5 C5:1.5 E5:1 | E5:2 D5:1 C5:1 | B4:1.5 D5:1.5 G5:1 | G5:2 E5:1 D5:1 | C5:1.5 E5:1.5 A5:1 | A5:2 G5:1 E5:1 | D5:1.5 E5:1.5 G5:1 | E5:3 -:1 |
def m2 = A4:0.5 C5:0.5 E5:1 A5:1 E5:1 | E5:1.5 D5:0.5 C5:2 | B4:0.5 D5:0.5 G5:1 B5:1 G5:1 | G5:1.5 E5:0.5 D5:2 | C5:0.5 E5:0.5 A5:1 C6:1 A5:1 | A5:1.5 G5:0.5 E5:2 | D5:0.5 E5:0.5 G5:1 B5:1 G5:1 |
// ---- ドラム（16分。kit=dnb）
def hh = - - h - - - h - - - h - - - h h
def d1 = k - h - s - h h - h k - s - h -
def d2 = k - h - s - h s?? - h k - s - h h
def dY = k+y - h - s - h h - h k - s - h -
def dF = k - h - s - h - k - k - s s?? s s
def dA = $dY | $d2 | $d1 | $d2 | $d1 | $d2 | $d1 | $dF |

// 前奏8｜A 16｜静かな所 8｜A 16
@pno piano vol=0.7 rev=0.45 dly=0.2
A4:4 | C5:4 | B4:4 | D5:4 | C5:4 | E5:4 | D5:2 E5:2 | G5:3 -:1 |
$m1
$m2 E5:3 -:1 |
E5:3 C5:1 | A4:4 | D5:3 B4:1 | G4:4 | E5:3 C5:1 | A5:4 | G5:2 E5:2 | E5:3 -:1 |
$m1
$m2 A5!:4 |

@ep epiano vol=0.36 rev=0.4 pan=-0.2 chorus=0.3
[$ecyc]*6

@pad pad vol=0.24 rev=0.6 pan=0.2
[$pcyc]*6

@bass reese vol=0.8 cut=900
-:32 |
[$bcyc]*5

@sub sub vol=0.5
-:32 |
[$bcyc]*5

@drums drums kit=dnb len=0.25 vol=0.95
-:16 | [$hh |]*3 $dF |
$dA $dA
[$hh |]*7 $dF |
$dA
$dY | $d2 | $d1 | $d2 | $d1 | $d2 | $d1 | k+y:4 |
`
});
