/* 音ゲー「オトフル」の曲。和風（ヨナ抜き短音階。箏のような撥弦の旋律、笛、やわらかい4つ打ちと太鼓）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'engawa', title: '雨宿りの縁側', kind: '和風', cat: '和風', bpm: 152, meter: 4,
  melody: ['koto'], drums: 'drums', lyrics: null, extra: ['hrp'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.05],[16,.25],[46,.3],[48,.4],[78,.6],[80,1],[112,.4],[126,.5],[128,1],[160,1],[176,.4]],
  sky: {a:['#0c0708','#1f1014','#33181f','#0c0708'], b:['#5a2a3a','#d77a8a','#ffe6d0','#3a1f2a'], glow:'#ffc4b0', rain:'#c8d8ff', fall:0.8},
  text: `title 雨宿りの縁側
tempo 152
reverb 3.0
delay 0.75

// ---- ハープの分散和音（8分）
def hAm = A3 E4 A4 C5 E5 C5 A4 E4
def hF = F3 C4 F4 A4 C5 A4 F4 C4
def hE = E3 B3 E4 B4 E5 B4 E4 B3
// ---- 和音
def sAm = A3+C4+E4:4
def sF = A3+C4+F4:4
def sE = B3+E4:4
// ---- 低音
def bA = A1:1.5 A1:0.5 A2:1 A1:1
def bF = F1:1.5 F1:0.5 F2:1 F1:1
def bE = E1:1.5 E1:0.5 E2:1 E1:1
// ---- ドラム（16分）
def w1 = k - - - k - w - k - - - k - w w
def w2 = k - h - k+c - h - k - h - k+c - h -
def wY = k+y - h - k+c - h - k - h - k+c - h -
def wT = l - l - t - t - l l t t l - k -
def wI = l - - - - - - - l - - - - - l l
// ---- サビ
def mC = A6:1 F6:0.5 E6:0.5 C6:1 E6:1 | E6:1 B5:0.5 C6:0.5 E6:2 | A5:0.5 B5:0.5 C6:0.5 E6:0.5 F6:1 E6:1 | E6:1 C6:0.5 B5:0.5 A5:2 | A6:1 F6:0.5 E6:0.5 C6:1 E6:1 | E6:1 F6:0.5 E6:0.5 B6:2 | A6:0.5 F6:0.5 E6:0.5 C6:0.5 B5:0.5 C6:0.5 E6:1 | A5:1 E6:1 A6:2 |

// 前奏4｜A 8｜B 8｜サビ 8｜間奏 4｜サビ 8｜後奏4
@koto pluck vol=0.74 rev=0.4 dly=0.2
E5:1 F5:1 E5:1 C5:1 | B4:1 C5:1 E5:2 | A5:1 B5:1 C6:1 B5:1 | A5:2 E5:2 |
A5:1 B5:0.5 C6:1.5 B5:1 | A5:1 E5:1 A5:2 | F5:1 A5:0.5 C6:1.5 B5:1 | B5:1 E5:1 B5:2 |
A5:1 B5:0.5 C6:1.5 E6:1 | F6:1 E6:1 C6:2 | A5:0.5 C6:0.5 F6:1 E6:1 C6:1 | B5:1 C6:0.5 B5:0.5 A5:2 |
C6:1.5 A5:0.5 F5:1 A5:1 | E6:1.5 C6:0.5 A5:2 | F6:1 E6:0.5 C6:0.5 A5:1 C6:1 | B5:1 E6:1 B5:2 |
C6:0.5 C6:0.5 F6:1 E6:0.5 C6:0.5 A5:1 | A5:0.5 C6:0.5 E6:1 A6:2 | B5:0.5 E6:0.5 B6:1 A6:0.5 F6:0.5 E6:1 | E6:0.5 F6:0.5 E6:0.5 C6:0.5 B5:2 |
$mC
A5:0.5 E5:0.5 A5:0.5 C6:0.5 E6:1 C6:1 | F5:0.5 A5:0.5 C6:0.5 F6:0.5 E6:1 C6:1 | A5:0.5 C6:0.5 E6:0.5 A6:0.5 F6:1 E6:1 | B5:1 E6:1 B6:2 |
$mC
A5:1 B5:0.5 C6:1.5 B5:1 | A5:1 E5:1 A5:2 | F5:1 A5:1 C6:1 E6:1 | A5!:4 |

@fue flute vol=0.4 rev=0.5 pan=0.25
-:16 |
E5:4 | E5:2 C5:2 | F5:4 | E5:4 | E5:4 | A5:2 E5:2 | F5:2 A5:2 | E5:4 |
F5:4 | E5:4 | F5:4 | E5:4 | A5:4 | A5:4 | B5:4 | B5:2 E6:2 |
C6:4 | B5:4 | A5:2 C6:2 | A5:4 | C6:4 | B5:4 | A5:2 C6:2 | A5:4 |
-:16 |
C6:4 | B5:4 | A5:2 C6:2 | A5:4 | C6:4 | B5:4 | A5:2 C6:2 | A5:4 |
E5:4 | E5:4 | F5:4 | E5:4 |

@hrp harp len=0.5 vol=0.3 rev=0.4 pan=-0.3
-:16 |
$hAm | $hAm | $hF | $hE | $hAm | $hAm | $hF | $hE |
$hF | $hAm | $hF | $hE | $hF | $hAm | $hE | $hE |
$hF | $hE | $hAm | $hAm | $hF | $hE | $hAm | $hAm |
$hAm | $hF | $hAm | $hE |
$hF | $hE | $hAm | $hAm | $hF | $hE | $hAm | $hAm |
$hAm | $hAm | $hF | A3+E4+A4:4 |

@pad strings vol=0.2 rev=0.6
$sAm | $sAm | $sAm | $sAm |
$sAm | $sAm | $sF | $sE | $sAm | $sAm | $sF | $sE |
$sF | $sAm | $sF | $sE | $sF | $sAm | $sE | $sE |
$sF | $sE | $sAm | $sAm | $sF | $sE | $sAm | $sAm |
$sAm | $sF | $sAm | $sE |
$sF | $sE | $sAm | $sAm | $sF | $sE | $sAm | $sAm |
$sAm | $sAm | $sF | $sAm |

@bass bass vol=0.5
-:16 |
$bA | $bA | $bF | $bE | $bA | $bA | $bF | $bE |
$bF | $bA | $bF | $bE | $bF | $bA | $bE | $bE |
$bF | $bE | $bA | $bA | $bF | $bE | $bA | $bA |
A1:4 | F1:4 | A1:4 | E1:4 |
$bF | $bE | $bA | $bA | $bF | $bE | $bA | $bA |
A1:4 | A1:4 | F1:4 | A1:4 |

@drums drums len=0.25 vol=0.5
[$wI |]*3 $wT |
[$w1 |]*7 $wT |
[$w2 |]*7 $wT |
$wY | [$w2 |]*6 $wT |
[$wI |]*3 $wT |
$wY | [$w2 |]*6 $wT |
k+y:4 | $wI | $wI | l+y:4 |
`
});
