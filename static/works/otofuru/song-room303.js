/* 音ゲー「オトフル」の曲。アシッドテクノ（すべってうねる低音の型が主役。4つ打ち）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'room303', title: '303号室', kind: 'アシッドテクノ', cat: 'テクノ', bpm: 138, meter: 4,
  melody: ['acid'], drums: 'drums', lyrics: null, extra: ['stab'], extraGrid: 0.5,
  preview: [96, 32],
  light: [[0,.05],[14,.15],[16,.35],[46,.4],[48,.6],[78,.65],[80,.1],[94,.3],[96,1],[128,1],[130,.6],[144,.4],[160,.1]],
  sky: {a:['#060a02','#121c04','#1e3006','#060a02'], b:['#2a5a0a','#a8e01a','#f8ff8a','#1e3a0a'], glow:'#d8ff3a', rain:'#9aff5a', fall:1.3},
  text: `title 303号室
tempo 138
reverb 1.6
delay 0.75

// ---- すべる低音の型（1小節ずつ）
def P1 = A2!:0.5 A3:0.5 A2:0.25 A2:0.25 C3!:0.5 A2:0.5 E3:0.25 E3:0.25 A2?:0.5 G3:0.5
def P2 = A2:0.5 A2:0.5 A3:0.5 A2:0.25 A2:0.25 C3:0.5 C3:0.5 E3:0.25 E3:0.25 D3:0.5
def P3 = A2:0.5 A3:0.25 A3:0.25 A2:0.5 C3:0.5 E3:0.25 E3:0.25 A2:0.5 G3:0.5 A3:0.5
def P4 = F2!:0.5 F3:0.5 F2:0.25 F2:0.25 A2!:0.5 F2:0.5 C3:0.25 C3:0.25 F2?:0.5 E3:0.5
def P5 = G2!:0.5 G3:0.5 G2:0.25 G2:0.25 B2!:0.5 G2:0.5 D3:0.25 D3:0.25 G2?:0.5 F3:0.5
def P6 = A3! E3 A3 C4! A3 E4 C4 A3
def P7 = F3! C3 F3 A3! F3 C4 A3 F3
def P8 = G3! D3 G3 B3! G3 D4 B3 G3
def P9 = A3:0.25 A3:0.25 E4:0.5 A3:0.25 A3:0.25 C4:0.5 A3:0.5 E4:0.5 G4:0.5 E4:0.5
// ---- 和音の合いの手
def tA = -:1.5 A3+C4+E4:0.5 -:1 A3+C4+E4:0.5 -:0.5
def tF = -:1.5 A3+C4+F4:0.5 -:1 A3+C4+F4:0.5 -:0.5
def tG = -:1.5 G3+B3+D4:0.5 -:1 G3+B3+D4:0.5 -:0.5
def tcyc = $tA | $tA | $tF | $tG |
// ---- 低音（裏打ち）
def ocyc = - A1 - A1 - A1 - A1 | - A1 - A1 - A1 - A1 | - F1 - F1 - F1 - F1 | - G1 - G1 - G1 - G1 |
// ---- ドラム（16分）
def t1 = k - h - k - o - k - h - k - o -
def t2 = k - h - k+c - o - k - h - k+c - o -
def t3 = k - h z k+c - o z k - h z k+c - o z
def tY = k+y - h z k+c - o z k - h z k+c - o z
def tX = k - h - k+c - o - k - s - s s s s
def tI = k - - - k - - - k - - - k - - -

// 前奏4｜A 8｜B 8｜静かな所 4｜山 8｜A 4｜後奏4
@acid acid len=0.5 vol=0.5 rev=0.15 dly=0.15 glide=0.06 cut=1100 q=10 wah=0.2875 drive=0.45
A2:4 | A2:2 A3:2 | A2:1 A2:1 A3:1 A2:1 | A2! A3 A2 C3! A2 E3 A2? G3 |
$P1 | $P2 | $P4 | $P5 | $P1 | $P2 | $P4 | $P5 |
$P3 | $P1 | $P4 | $P5 | $P3 | $P6 | $P7 | $P8 |
A2:4 | F2:4 | G2:2 G3:2 | A2:1 A3:1 A2 A3 A2 A3 |
$P6 | $P9 | $P7 | $P8 | $P6 | $P9 | $P7 | $P8 |
$P1 | $P2 | $P4 | $P5 |
$P1 | A2:1 A3:1 A2:2 | A2:2 A3:2 | A2!:4 |

@stab saw vol=0.22 rev=0.35 dly=0.3 pan=0.25 cut=2600
-:16 | -:32 |
$tcyc $tcyc
-:16 |
$tcyc $tcyc
$tcyc
-:16 |

@pad pad vol=0.24 rev=0.6 pan=-0.2
-:16 | -:32 | -:32 |
A3+C4+E4:4 | A3+C4+F4:4 | G3+B3+D4:8 |
[A3+C4+E4:8 | A3+C4+F4:4 | G3+B3+D4:4 |]*2
-:16 |
A3+C4+E4:8 | A3+C4+E4:8 |

@sub sub len=0.5 vol=0.55
-:16 |
$ocyc $ocyc
$ocyc $ocyc
A1:4 | F1:4 | G1:4 | G1:4 |
$ocyc $ocyc
$ocyc
$ocyc

@drums drums len=0.25 vol=0.52
[$tI |]*4
[$t1 |]*7 $tX |
[$t2 |]*7 $tX |
-:12 | s s s s s s s s s! s! s! s! s! s! s! s! |
$tY | [$t3 |]*6 $tX |
[$t2 |]*3 $tX |
$t1 | $tI | $tI | k+y:4 |
`
});
