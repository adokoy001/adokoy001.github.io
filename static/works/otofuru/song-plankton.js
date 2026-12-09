/* 音ゲー「オトフル」の曲。サイケデリックトランス（転がる16分の低音、うねる音、くり返す短い型）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'plankton', title: '蛍光プランクトン', kind: 'サイケデリックトランス', cat: 'テクノ', bpm: 145, meter: 4,
  melody: ['lead'], drums: 'drums', lyrics: null, extra: ['bass'], extraGrid: 0.5,
  preview: [80, 32],
  light: [[0,.05],[16,.3],[46,.4],[48,.1],[76,.3],[80,1],[112,.7],[142,.8],[144,.4],[160,.2]],
  sky: {a:['#020a08','#04201a','#0a3a2a','#020a08'], b:['#0a6a5a','#22e0a0','#d0ff5a','#0a3a4a'], glow:'#7dffb0', rain:'#5af0ff', fall:1.4},
  text: `title 蛍光プランクトン
tempo 145
reverb 2.2
delay 0.75

// ---- 低音（キックのあとの16分3つ）
def bE = [- E1 E1 E1]*4
def bF = [- F1 F1 F1]*4
def bA = [- A1 A1 A1]*4
def bG = [- G1 G1 G1]*4
def bD = [- D1 D1 D1]*4
// ---- うねる音（16分）
def qE = E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E3 E2 E3
def qF = F2 F2 F3 F2 F2 F3 F2 F2 F3 F2 F2 F3 F2 F3 F2 F3
def qA = A2 A2 A3 A2 A2 A3 A2 A2 A3 A2 A2 A3 A2 A3 A2 A3
def qG = G2 G2 G3 G2 G2 G3 G2 G2 G3 G2 G2 G3 G2 G3 G2 G3
// ---- ドラム（16分）
def p1 = k - h o k+c - h o k - h o k+c - h o
def pY = k+y - h o k+c - h o k - h o k+c - h o
def pK = k - - - k - - - k - - - k - - -
def pF = k - h o k+c - h o k - s - s s s s
// ---- 旋律の型（1小節ずつ）
def r1 = E5:0.5 E5:0.25 F5:0.25 G5:0.5 E5:0.5 B5:0.5 A5:0.25 G5:0.25 F5:0.5 E5:0.5
def r2 = E5:0.5 G5:0.5 B5:0.5 E6:0.5 D6:0.5 B5:0.5 G5:0.5 F5:0.5
def r3 = F5:0.5 F5:0.25 G5:0.25 A5:0.5 F5:0.5 C6:0.5 B5:0.25 A5:0.25 G5:0.5 F5:0.5
def r4 = E6:1 D6:0.5 B5:0.5 G5:0.5 F5:0.5 E5:1
def c1 = E6:0.5 E6:0.25 F6:0.25 G6:0.5 E6:0.5 B6:0.5 A6:0.25 G6:0.25 F6:0.5 E6:0.5
def c2 = G6:0.5 F6:0.5 E6:0.5 B5:0.5 E6:0.5 F6:0.5 G6:1
def c3 = F6:0.5 F6:0.25 G6:0.25 A6:0.5 F6:0.5 C6:0.5 F6:0.5 A6:1
def c4 = B6:0.5 G#6:0.5 E6:0.5 G#6:0.5 B6:2

// 前奏4｜A 8｜静かな所 8｜山 8｜A 8｜後奏4
@lead square vol=0.36 rev=0.25 dly=0.3
E5:2 -:2 | E5:1 F5:1 E5:2 | E5:2 B5:2 | E5:0.5 F5:0.5 G5:0.5 A5:0.5 B5:2 |
$r1 | $r1 | $r3 | $r1 | $r1 | $r2 | $r3 | $r4 |
B5:4 | C6:4 | B5:2 E6:2 | F6:2 C6:2 | E6:2 A5:2 | D6:2 G5:2 | F5:1 A5:1 C6:1 F6:1 | E6:1 G#6:1 B6:2 |
$c1 | $c2 | $c3 | $c1 | $c1 | $c2 | $c3 | $c4 |
$r1 | $r2 | $r3 | $r1 | $c1 | $c2 | $c3 | $r4 |
E5:2 B5:2 | E5:1 F5:1 E5:2 | E5:2 -:2 | E5!:4 |

@acid acid len=0.25 vol=0.3 rev=0.15 pan=0.25 glide=0.03 cut=900 q=9 wah=2.4167
-:16 |
$qE | $qE | $qF | $qE | $qE | $qE | $qF | $qE |
-:32 |
$qE | $qE | $qF | $qE | $qA | $qG | $qF | $qE |
$qE | $qE | $qF | $qE | $qE | $qE | $qF | $qE |
$qE | $qE | E2:4 | -:4 |

@pad pad vol=0.24 rev=0.6 pan=-0.2
-:16 | -:32 |
E3+G3+B3:4 | F3+A3+C4:4 | E3+G3+B3:4 | F3+A3+C4:4 | A3+C4+E4:4 | G3+B3+D4:4 | F3+A3+C4:4 | E3+G#3+B3:4 |
E3+G3+B3:8 | F3+A3+C4:4 | E3+G3+B3:4 | A3+C4+E4:4 | G3+B3+D4:4 | F3+A3+C4:4 | E3+G#3+B3:4 |
-:32 |
E3+G3+B3:8 | E3+G3+B3:8 |

@bass bass len=0.25 vol=0.55 cut=1400
$bE | $bE | $bE | $bE |
$bE | $bE | $bF | $bE | $bE | $bE | $bF | $bE |
E1:4 | F1:4 | E1:4 | F1:4 | A1:4 | G1:4 | F1:4 | E1:4 |
$bE | $bE | $bF | $bE | $bA | $bG | $bF | $bE |
$bE | $bE | $bF | $bE | $bE | $bE | $bF | $bE |
$bE | $bE | $bE | E1:4 |

@drums drums len=0.25 vol=0.5
[$pK |]*3 $pF |
$pY | [$p1 |]*6 $pF |
-:16 | [$pK |]*3 $pF |
$pY | [$p1 |]*6 $pF |
$pY | [$p1 |]*6 $pF |
$pY | $p1 | $pK | k+y:4 |
`
});
