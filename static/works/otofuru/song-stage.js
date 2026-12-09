/* 音ゲー「オトフル」の曲。チップチューン（ホ短調。速い。ゲームの最後の面のような曲）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'stage', title: 'さいごのステージ', kind: 'チップチューン', cat: 'チップ', bpm: 180, meter: 4,
  melody: ['lead'], drums: 'drums', lyrics: null, extra: ['bass'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.1],[16,.4],[46,.45],[48,.3],[78,.6],[80,1],[112,.5],[142,.6],[144,1],[176,1],[184,.7]],
  sky: {a:['#12030a','#2a0612','#4a0a1c','#12030a'], b:['#5a0f2a','#d23a4a','#ffd27a','#3a0a18'], glow:'#ffb347', rain:'#ff6a7a', fall:1.8},
  text: `title さいごのステージ
tempo 180
reverb 1.2
delay 0.5

// ---- 分散和音（16分）
def aEm = [E4 G4 B4 E5]*4
def aC = [E4 G4 C5 E5]*4
def aD = [D4 F#4 A4 D5]*4
def aBm = [D4 F#4 B4 D5]*4
def aB = [D#4 F#4 B4 D#5]*4
def aAm = [E4 A4 C5 E5]*4
// ---- 低音（8分、オクターブ）
def bE = [E2 E3]*4
def bC = [C2 C3]*4
def bD = [D2 D3]*4
def bB = [B1 B2]*4
def bA = [A1 A2]*4
// ---- ドラム（16分。kit=chip）
def g1 = k - h - s - h - k - k - s - h -
def g2 = k - h - s - h k - k h - s - s s
def gY = k+y - h - s - h - k - k - s - h -
def gF = k k s - k k s - s s s s t t l l
def gA = $gY | $g2 | $g1 | $g2 | $g1 | $g2 | $g1 | $gF |
// ---- A の旋律
def mA = E5:0.5 E5:0.5 B5:1 A5:0.5 G5:0.5 F#5:1 | G5:0.5 G5:0.5 C6:1 B5:0.5 A5:0.5 G5:1 | A5:0.5 A5:0.5 D6:1 C6:0.5 B5:0.5 A5:1 | B5:1 F#5:0.5 B5:0.5 D6:2 | E6:0.5 E6:0.5 B5:1 G6:0.5 F#6:0.5 E6:1 | E6:0.5 E6:0.5 C6:1 G6:0.5 F#6:0.5 E6:1 | F#6:0.5 E6:0.5 D6:0.5 C6:0.5 D6:0.5 E6:0.5 F#6:1 | F#6:1 D#6:0.5 F#6:0.5 B6:2 |
// ---- サビ（はじめの7小節）
def mC = E6:0.75 G6:0.75 E6:0.5 C6:0.75 E6:0.75 G6:0.5 | F#6:0.75 A6:0.75 F#6:0.5 D6:0.75 F#6:0.75 A6:0.5 | B6:1 A6:0.5 F#6:0.5 D6:1 F#6:1 | G6:0.5 F#6:0.5 E6:1 B5:1 E6:1 | E6:0.75 G6:0.75 E6:0.5 C6:0.75 E6:0.75 G6:0.5 | F#6:0.75 A6:0.75 F#6:0.5 D6:0.75 F#6:0.75 A6:0.5 | B6:0.5 F#6:0.5 D#6:0.5 F#6:0.5 B6:0.5 F#6:0.5 D#6:0.5 F#6:0.5 |

// 前奏4｜A 8｜B 8｜サビ 8｜A 8｜サビ 8｜おわり 2
@lead pulse vol=0.42 rev=0.12 dly=0.2
E5:2 B5:2 | G5:2 E6:2 | D6:2 A5:2 | B5:1 D6:1 F#6:2 |
$mA
A5:1.5 C6:0.5 E6:2 | G5:1.5 B5:0.5 E6:2 | A5:0.5 C6:0.5 E6:0.5 A6:0.5 G6:1 E6:1 | B5:0.5 E6:0.5 G6:0.5 B6:0.5 A6:1 G6:1 |
G6:1 E6:0.5 C6:0.5 E6:1 G6:1 | A6:1 F#6:0.5 D6:0.5 F#6:1 A6:1 | B6:0.5 A6:0.5 F#6:0.5 D#6:0.5 B5:0.5 D#6:0.5 F#6:0.5 A6:0.5 | B5:0.25 D#6:0.25 F#6:0.25 B6:0.25 B5:0.25 D#6:0.25 F#6:0.25 B6:0.25 B6:2 |
$mC E6:1 B5:1 E6:2 |
$mA
$mC E6:1 G6:1 B6:2 |
E6:1 B5:1 G5:1 B5:1 | E6!:4 |

@arp square len=0.25 vol=0.15 rev=0.1 pan=0.3
$aEm | $aEm | $aD | $aBm |
$aEm | $aC | $aD | $aBm | $aEm | $aC | $aD | $aB |
$aAm | $aEm | $aAm | $aEm | $aC | $aD | $aB | $aB |
$aC | $aD | $aBm | $aEm | $aC | $aD | $aB | $aEm |
$aEm | $aC | $aD | $aBm | $aEm | $aC | $aD | $aB |
$aC | $aD | $aBm | $aEm | $aC | $aD | $aB | $aEm |
$aEm | E4+G4+B4:4 |

@harm square vol=0.13 rev=0.1 pan=-0.3
-:16 | -:32 |
E5:4 | E5:4 | E5:4 | E5:4 | E5:4 | F#5:4 | F#5:4 | F#5:2 B5:2 |
G5:4 | A5:4 | F#5:4 | G5:4 | G5:4 | A5:4 | F#5:4 | G5:4 |
-:32 |
G5:4 | A5:4 | F#5:4 | G5:4 | G5:4 | A5:4 | F#5:4 | G5:4 |
G5:4 | G5:4 |

@bass triangle len=0.5 vol=0.6
$bE | $bE | $bD | $bB |
$bE | $bC | $bD | $bB | $bE | $bC | $bD | $bB |
$bA | $bE | $bA | $bE | $bC | $bD | $bB | $bB |
$bC | $bD | $bB | $bE | $bC | $bD | $bB | $bE |
$bE | $bC | $bD | $bB | $bE | $bC | $bD | $bB |
$bC | $bD | $bB | $bE | $bC | $bD | $bB | $bE |
$bE | E2:4 |

@drums drums kit=chip len=0.25 vol=0.5
$g1 | $g1 | $g1 | $gF |
$gA
$gA
$gA
$gA
$gA
$gY | k+y:4 |
`
});
