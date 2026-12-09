/* 音ゲー「オトフル」の曲。J-core（とても速い4つ打ち、刻む和音、はねるシンセの旋律）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'drops', title: '超特急ドロップス', kind: 'J-core', cat: 'ハードコア', bpm: 188, meter: 4,
  melody: ['lead'], layer: ['lead2'], drums: 'drums', lyrics: null, extra: ['stab'], extraGrid: 0.5,
  preview: [80, 32],
  light: [[0,.2],[14,.3],[16,.55],[46,.55],[48,.4],[76,.7],[80,1],[112,.2],[126,.3],[128,.45],[158,.7],[160,1],[192,1],[200,.8]],
  sky: {a:['#14020e','#2e0624','#520a3c','#14020e'], b:['#ff2d8a','#ff7ab8','#fff0a0','#8a1460'], glow:'#fff0a0', rain:'#7af0ff', fall:2.0},
  text: `title 超特急ドロップス
tempo 188
reverb 1.6
delay 0.75

// ---- 刻む和音（裏打ち）
def tAm = - A3+C4+E4 - A3+C4+E4 - A3+C4+E4 - A3+C4+E4
def tF = - F3+A3+C4 - F3+A3+C4 - F3+A3+C4 - F3+A3+C4
def tG = - G3+B3+D4 - G3+B3+D4 - G3+B3+D4 - G3+B3+D4
def tEm = - G3+B3+E4 - G3+B3+E4 - G3+B3+E4 - G3+B3+E4
def tE = - G#3+B3+E4 - G#3+B3+E4 - G#3+B3+E4 - G#3+B3+E4
def tDm = - F3+A3+D4 - F3+A3+D4 - F3+A3+D4 - F3+A3+D4
// ---- 低音（裏打ち）
def oA = - A1 - A1 - A1 - A1
def oF = - F1 - F1 - F1 - F1
def oG = - G1 - G1 - G1 - G1
def oE = - E1 - E1 - E1 - E1
def oD = - D2 - D2 - D2 - D2
// ---- ドラム（16分）
def j1 = k - z - k+c - z - k - z - k+c - z -
def j2 = k - z - k+c - z - k - z k k+c - z s
def jY = k+y - z - k+c - z - k - z - k+c - z -
def jI = k - - - k - - - k - - - k - - -
def jR1 = s - - - s - - - s - - - s - - -
def jR2 = s - s - s - s - s - s - s - s -
def jR = s s s s s s s s s! s! s! s! s! s! s! s!
def jA = $jY | $j1 | $j1 | $j2 | $j1 | $j1 | $j1 | $j2 |
// ---- 旋律
def mI = A5:0.75 A5:0.75 A5:0.5 C6:0.75 C6:0.75 C6:0.5 | E6:0.75 E6:0.75 E6:0.5 D6:1 C6:1 | A5:0.75 A5:0.75 A5:0.5 C6:0.75 C6:0.75 C6:0.5 | E6:1 G#6:1 B6:2 |
def mA = A5:0.75 C6:0.75 E6:0.5 D6:0.75 C6:0.75 A5:0.5 | A5:0.75 C6:0.75 F6:0.5 E6:0.75 C6:0.75 A5:0.5 | B5:0.75 D6:0.75 G6:0.5 F6:0.75 D6:0.75 B5:0.5 | B5:1 E6:1 G6:2 | A5:0.75 C6:0.75 E6:0.5 D6:0.75 C6:0.75 A5:0.5 | C6:0.75 F6:0.75 A6:0.5 G6:0.75 F6:0.75 C6:0.5 | D6:0.75 G6:0.75 B6:0.5 A6:0.75 G6:0.75 D6:0.5 | E6:0.5 G#6:0.5 B6:1 E6:0.5 G#6:0.5 B6:1 |
def mB = C6:2 A5:1 C6:1 | D6:2 B5:1 D6:1 | E6:2 B5:1 E6:1 | E6:1 C6:1 A5:2 | F6:1.5 D6:0.5 A5:1 D6:1 | E6:1.5 B5:0.5 G#5:1 B5:1 | E6:0.5 E6:0.5 E6:0.5 E6:0.5 G#6:0.5 G#6:0.5 G#6:0.5 G#6:0.5 | [B6:0.25]*8 E6:1 -:1 |
def mC = A6:1 G6:0.5 F6:0.5 E6:0.5 F6:0.5 C6:1 | B6:1 A6:0.5 G6:0.5 F6:0.5 G6:0.5 D6:1 | G6:1 E6:0.5 B5:0.5 E6:0.5 G6:0.5 B6:1 | A6:1.5 E6:0.5 C6:1 E6:1 | A6:1 G6:0.5 F6:0.5 E6:0.5 F6:0.5 C6:1 | B6:1 A6:0.5 G6:0.5 A6:0.5 B6:0.5 G6:1 | C6:0.5 E6:0.5 A6:0.5 E6:0.5 C6:0.5 E6:0.5 A6:1 |
def mK = A5:2 E6:2 | C6:2 A5:2 | B5:2 D6:2 | E6:1 G#6:1 B6:2 |
def mAll = $mI $mA $mB $mC A6:0.5 G6:0.5 E6:0.5 D6:0.5 E6:2 | $mK $mB $mC A6:0.5 G6:0.5 E6:0.5 C6:0.5 A5:2 | A5:1 C6:1 E6:1 A6:1 | A6!:4 |

// 前奏4｜A 8｜B 8｜サビ 8｜静かな所 4｜B 8｜サビ 8｜おわり 2
@lead lead vol=0.46 rev=0.22 dly=0.2
$mAll

@lead2 saw vol=0.2 rev=0.22 pan=-0.25 det=-9 cut=5600
$mAll

@stab saw len=0.5 vol=0.2 rev=0.2 pan=0.25 cut=3200
$tAm | $tAm | $tF | $tE |
$tAm | $tF | $tG | $tEm | $tAm | $tF | $tG | $tE |
$tF | $tG | $tEm | $tAm | $tDm | $tE | $tE | $tE |
$tF | $tG | $tEm | $tAm | $tF | $tG | $tAm | $tAm |
-:16 |
$tF | $tG | $tEm | $tAm | $tDm | $tE | $tE | $tE |
$tF | $tG | $tEm | $tAm | $tF | $tG | $tAm | $tAm |
$tAm | A3+C4+E4:4 |

@pad strings vol=0.24 rev=0.5
-:16 | -:32 |
F3+A3+C4:4 | G3+B3+D4:4 | G3+B3+E4:4 | A3+C4+E4:4 | F3+A3+D4:4 | G#3+B3+E4:4 | G#3+B3+E4:4 | G#3+B3+E4:4 |
-:32 |
A3+C4+E4:4 | F3+A3+C4:4 | G3+B3+D4:4 | G#3+B3+E4:4 |
F3+A3+C4:4 | G3+B3+D4:4 | G3+B3+E4:4 | A3+C4+E4:4 | F3+A3+D4:4 | G#3+B3+E4:4 | G#3+B3+E4:4 | G#3+B3+E4:4 |
-:32 |
A3+C4+E4:4 | A3+C4+E4:4 |

@bass fmbass len=0.5 vol=0.5
$oA | $oA | $oF | $oE |
$oA | $oF | $oG | $oE | $oA | $oF | $oG | $oE |
$oF | $oG | $oE | $oA | $oD | $oE | E1:4 | E1:4 |
$oF | $oG | $oE | $oA | $oF | $oG | $oA | $oA |
A1:4 | F1:4 | G1:4 | E1:4 |
$oF | $oG | $oE | $oA | $oD | $oE | E1:4 | E1:4 |
$oF | $oG | $oE | $oA | $oF | $oG | $oA | $oA |
$oA | A1:4 |

@drums drums len=0.25 vol=0.52 drive=0.3
[$jI |]*3 $jR2 |
$jA
$jY | [$j1 |]*4 $jR1 | $jR2 | $jR |
$jA
-:8 | $jR1 | $jR2 |
$jY | [$j1 |]*4 $jR1 | $jR2 | $jR |
$jA
$jY | k+y:4 |
`
});
