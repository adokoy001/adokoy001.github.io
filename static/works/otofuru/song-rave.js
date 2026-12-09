/* 音ゲー「オトフル」の曲。ハッピーハードコア（4つ打ち、ピアノの刻み、明るいシンセの旋律、裏打ちの低音）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'rave', title: 'はれ、ときどきレイブ', kind: 'ハッピーハードコア', cat: 'ハードコア', bpm: 176, meter: 4,
  melody: ['lead'], layer: ['lead2'], drums: 'drums', lyrics: null, extra: ['pno'], extraGrid: 0.5,
  preview: [80, 32],
  light: [[0,.2],[14,.3],[16,.6],[46,.6],[48,.15],[76,.4],[80,1],[112,.6],[142,.7],[144,1],[176,1],[184,.8]],
  sky: {a:['#0a0a2a','#1a1450','#3a1a6a','#0a0a2a'], b:['#2a6aff','#7ad0ff','#fff27a','#3a4ad0'], glow:'#fff27a', rain:'#ff8ad8', fall:1.7},
  text: `title はれ、ときどきレイブ
tempo 176
reverb 1.8
delay 0.75

// ---- ピアノの刻み（3・3・2）
def pF = F4+A4+C5:1.5 F4+A4+C5:1.5 F4+A4+C5:1
def pC = E4+G4+C5:1.5 E4+G4+C5:1.5 E4+G4+C5:1
def pDm = F4+A4+D5:1.5 F4+A4+D5:1.5 F4+A4+D5:1
def pBb = F4+Bb4+D5:1.5 F4+Bb4+D5:1.5 F4+Bb4+D5:1
def pAm = E4+A4+C5:1.5 E4+A4+C5:1.5 E4+A4+C5:1
def pBC = F4+Bb4+D5:1.5 F4+Bb4+D5:0.5 E4+G4+C5:1 E4+G4+C5:1
def pcyc = $pF | $pC | $pDm | $pBb | $pF | $pC | $pDm | $pBC |
// ---- 低音（裏打ち）
def oF = - F2 - F2 - F2 - F2
def oC = - C2 - C2 - C2 - C2
def oD = - D2 - D2 - D2 - D2
def oBb = - Bb1 - Bb1 - Bb1 - Bb1
def oA = - A1 - A1 - A1 - A1
def oBC = - Bb1 - Bb1 - C2 - C2
def ocyc = $oF | $oC | $oD | $oBb | $oF | $oC | $oD | $oBC |
// ---- ドラム（16分）
def h1 = k - o - k+c - o - k - o - k+c - o -
def h2 = k - o - k+c - o - k - o - k+c - o s
def hY = k+y - o - k+c - o - k - o - k+c - o -
def hI = k - - - k - - - k - - - k - - -
def hR1 = s - - - s - - - s - - - s - - -
def hR2 = s - s - s - s - s - s - s - s -
def hR = s s s s s s s s s! s! s! s! s! s! s! s!
def hA = $hY | $h1 | $h1 | $h2 | $h1 | $h1 | $h1 | $h2 |
// ---- 旋律
def mI = A5:1 -:1 C6:1 -:1 | G5:1 -:1 C6:1 -:1 | A5:1 -:1 D6:1 -:1 | Bb5:0.5 D6:0.5 F6:1 E6:1 G6:1 |
def mA = A5:1 C6:1 F6:1 C6:1 | G5:1 C6:1 E6:1.5 D6:0.5 | D6:1 A5:1 F6:1 E6:0.5 D6:0.5 | D6:1.5 C6:0.5 Bb5:2 | A5:1 C6:1 F6:1 A6:1 | G6:1.5 E6:0.5 C6:1 E6:1 | F6:0.5 E6:0.5 D6:1 A5:0.5 D6:0.5 F6:1 | F6:1 D6:1 E6:1 G6:1 |
def mB = D6:2 F6:2 | E6:2 G6:2 | E6:2 C6:2 | D6:3 -:1 | D6:1 F6:1 Bb6:2 | C6:1 E6:1 G6:2 | G6:0.5 G6:0.5 G6:0.5 G6:0.5 A6:0.5 A6:0.5 A6:0.5 A6:0.5 | G6:0.5 G6:0.5 A6:0.5 A6:0.5 Bb6:0.5 Bb6:0.5 C6:0.5 E6:0.5 |
def mC = F6:0.5 F6:0.5 A6:1 G6:0.5 F6:0.5 C6:1 | E6:0.5 E6:0.5 G6:1 F6:0.5 E6:0.5 C6:1 | D6:0.5 D6:0.5 F6:1 E6:0.5 D6:0.5 A5:1 | Bb5:0.5 D6:0.5 F6:1 E6:1 C6:1 | F6:0.5 F6:0.5 A6:1 G6:0.5 F6:0.5 C6:1 | E6:0.5 E6:0.5 G6:1 Bb6:0.5 A6:0.5 G6:1 | A6:1 F6:0.5 D6:0.5 F6:1 A6:1 | Bb6:1 A6:0.5 G6:0.5 E6:1 G6:1 |
def mO = F6:1 C6:1 A5:1 C6:1 | F6!:4 |

// 前奏4｜A 8｜静かな所 8｜サビ 8｜A 8｜サビ 8｜おわり 2
@lead lead vol=0.46 rev=0.25 dly=0.2
$mI $mA $mB $mC $mA $mC $mO

@lead2 saw vol=0.2 rev=0.25 pan=0.25 det=9 cut=5200
$mI $mA $mB $mC $mA $mC $mO

@pno piano vol=0.4 rev=0.25 pan=-0.2
$pF | $pC | $pDm | $pBC |
$pcyc
Bb3+D4+F4:4 | C4+E4+G4:4 | A3+C4+E4:4 | D4+F4+A4:4 | $pBb | $pC | $pC | $pC |
$pcyc $pcyc $pcyc
$pF | F4+A4+C5!:4 |

@pad pad vol=0.24 rev=0.5 pan=0.2
-:16 | -:32 |
Bb3+D4+F4:4 | C4+E4+G4:4 | A3+C4+E4:4 | D4+F4+A4:4 | Bb3+D4+F4:4 | C4+E4+G4:4 | C4+E4+G4:4 | C4+E4+G4:4 |
[F3+A3+C4:4 | E3+G3+C4:4 | F3+A3+D4:4 | F3+Bb3+D4:4 |]*2
-:32 |
[F3+A3+C4:4 | E3+G3+C4:4 | F3+A3+D4:4 | F3+Bb3+D4:4 |]*2
F3+A3+C4:4 | F3+A3+C4:4 |

@bass fmbass len=0.5 vol=0.5
$oF | $oC | $oD | $oBC |
$ocyc
-:16 | $oBb | $oC | C2:4 | C2:4 |
$ocyc $ocyc $ocyc
$oF | F1:4 |

@drums drums len=0.25 vol=0.52 drive=0.25
[$hI |]*3 $hR2 |
$hA
-:16 | $hR1 | $hR1 | $hR2 | $hR |
$hA $hA $hA
$hY | k+y:4 |
`
});
