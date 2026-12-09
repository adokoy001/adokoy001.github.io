/* 音ゲー「オトフル」の曲。チップチューン（矩形波の旋律と分散和音、三角波の低音、8bit のドラム）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'pixel', title: '8ビットの水たまり', kind: 'チップチューン', cat: 'チップ', bpm: 150, meter: 4,
  melody: ['lead'], drums: 'drums', lyrics: null, extra: ['bass'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.1],[14,.2],[16,.5],[46,.5],[48,.4],[78,.6],[80,1],[112,.5],[126,.6],[128,1],[160,1],[168,.7]],
  sky: {a:['#020d12','#04202a','#083440','#020d12'], b:['#0b5a4a','#27b38a','#e9ff9a','#0c3a34'], glow:'#d6ff6a', rain:'#6affc8', fall:1.1},
  text: `title 8ビットの水たまり
tempo 150
reverb 1.2
delay 0.5

// ---- 分散和音（16分）
def aC = [C4 E4 G4 C5]*4
def aG = [B3 D4 G4 B4]*4
def aAm = [C4 E4 A4 C5]*4
def aF = [C4 F4 A4 C5]*4
def aEm = [B3 E4 G4 B4]*4
// ---- 低音（8分、オクターブ）
def bC = [C2 C3]*4
def bG = [G1 G2]*4
def bA = [A1 A2]*4
def bF = [F1 F2]*4
def bE = [E1 E2]*4
// ---- ドラム（16分。kit=chip）
def c1 = k - h - s - h - k k h - s - h -
def c2 = k - h - s - h h k - k - s - h h
def cY = k+y - h - s - h - k k h - s - h -
def cF = k - s - k - s - s s s s t t l l
def cA = $cY | $c2 | $c1 | $c2 | $c1 | $c2 | $c1 | $cF |
// ---- B の後半4小節（あとで、もう一度使う）
def mB2 = A5:0.5 C6:0.5 F6:0.5 C6:0.5 A5:0.5 C6:0.5 F6:1 | B5:0.5 D6:0.5 G6:0.5 D6:0.5 B5:0.5 D6:0.5 G6:1 | E6:0.25 G6:0.25 E6:0.25 C6:0.25 G5:0.25 C6:0.25 E6:0.25 G6:0.25 C6:1 E6:1 | G6:0.5 E6:0.5 C6:0.5 G5:0.5 C6:2 |
// ---- サビ（はじめの7小節）
def mC = A5:0.5 C6:0.5 E6:1 D6:0.5 C6:0.5 E6:1 | A5:0.5 C6:0.5 F6:1 E6:0.5 C6:0.5 A5:1 | G5:0.5 C6:0.5 E6:1 G6:0.5 E6:0.5 C6:1 | D6:0.5 B5:0.5 G5:0.5 B5:0.5 D6:1 G6:1 | A6:0.5 E6:0.5 C6:0.5 E6:0.5 A6:0.5 E6:0.5 C6:0.5 E6:0.5 | A6:0.5 F6:0.5 C6:0.5 F6:0.5 A6:0.5 F6:0.5 C6:0.5 F6:0.5 | G6:1 E6:0.5 C6:0.5 E6:1 G6:1 |

// 前奏4｜A 8｜B 8｜サビ 8｜B の後半 4｜サビ 8｜おわり 2
@lead pulse vol=0.42 rev=0.12 dly=0.2
G5:2 E5:2 | G5:2 D5:2 | A5:2 E5:2 | F5:1 A5:1 G5:1 B5:1 |
C5:0.5 C5:0.5 G5:1 E5:0.5 E5:0.5 C6:1 | B5:0.5 A5:0.5 G5:1 D5:0.5 G5:0.5 B5:1 | A5:0.5 A5:0.5 E6:1 C6:0.5 C6:0.5 A5:1 | G5:0.5 F5:0.5 A5:0.5 C6:0.5 G5:2 |
C5:0.5 C5:0.5 G5:1 E5:0.5 E5:0.5 C6:1 | D6:0.5 C6:0.5 B5:1 G5:0.5 B5:0.5 D6:1 | E6:0.5 D6:0.5 C6:0.5 A5:0.5 C6:0.5 D6:0.5 E6:1 | F6:0.5 E6:0.5 D6:0.5 C6:0.5 D6:1 G5:1 |
A5:1.5 C6:0.5 F6:1 E6:1 | D6:1.5 B5:0.5 G5:2 | G5:1.5 B5:0.5 E6:1 D6:1 | C6:1.5 A5:0.5 E5:2 |
$mB2
$mC G6:0.5 F6:0.5 D6:0.5 B5:0.5 D6:1 G6:1 |
$mB2
$mC G6:0.5 F6:0.5 D6:0.5 B5:0.5 G5:1 B5:1 |
C6:1 G5:1 E6:1 G6:1 | C6!:4 |

@arp square len=0.25 vol=0.15 rev=0.1 pan=0.3
$aC | $aG | $aAm | $aF |
$aC | $aG | $aAm | $aF | $aC | $aG | $aAm | $aF |
$aF | $aG | $aEm | $aAm | $aF | $aG | $aC | $aC |
$aAm | $aF | $aC | $aG | $aAm | $aF | $aC | $aG |
$aF | $aG | $aC | $aC |
$aAm | $aF | $aC | $aG | $aAm | $aF | $aC | $aG |
$aC | C4+E4+G4:4 |

@harm square vol=0.14 rev=0.1 pan=-0.3
-:16 | -:32 | -:32 |
C5:4 | A4:4 | G4:4 | B4:4 | C5:4 | C5:4 | E5:4 | D5:4 |
-:16 |
C5:4 | A4:4 | G4:4 | B4:4 | C5:4 | C5:4 | E5:4 | D5:4 |
E5:4 | E5:4 |

@bass triangle len=0.5 vol=0.6
$bC | $bG | $bA | $bF |
$bC | $bG | $bA | $bF | $bC | $bG | $bA | $bF |
$bF | $bG | $bE | $bA | $bF | $bG | $bC | $bC |
$bA | $bF | $bC | $bG | $bA | $bF | $bC | $bG |
$bF | $bG | $bC | $bC |
$bA | $bF | $bC | $bG | $bA | $bF | $bC | $bG |
$bC | C2:4 |

@drums drums kit=chip len=0.25 vol=0.5
- - h - - - h - - - h - - - h - | - - h - - - h - - - h - - - h h | $c1 | $cF |
$cA
$cA
$cA
$c1 | $c2 | $c1 | $cF |
$cA
$cY | k+y:4 |
`
});
