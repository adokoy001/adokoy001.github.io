/* 音ゲー「オトフル」の曲。ユーロビート（シンセブラスのリフ、オクターブで跳ねる低音、速い4つ打ち）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'touge', title: '峠のしぶき', kind: 'ユーロビート', cat: 'ユーロビート', bpm: 156, meter: 4,
  melody: ['riff','lead'], layer: ['lay'], drums: 'drums', lyrics: null, extra: ['bass'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.2],[30,.5],[32,.35],[62,.4],[64,.5],[78,.7],[80,1],[112,.6],[128,1],[160,1],[168,.8]],
  sky: {a:['#0a0510','#1a0a2a','#2a0f3a','#0a0510'], b:['#ff3d3d','#ff9a3a','#ffe9a0','#6a1430'], glow:'#ffe08a', rain:'#ff7a6a', fall:1.9},
  text: `title 峠のしぶき
tempo 156
reverb 1.8
delay 0.75

// ---- 低音（8分、オクターブ）
def bD = [D2 D3]*4
def bBb = [Bb1 Bb2]*4
def bC = [C2 C3]*4
def bA = [A1 A2]*4
def bG = [G1 G2]*4
// ---- 和音
def sDm = D4+F4+A4:4
def sBb = D4+F4+Bb4:4
def sC = E4+G4+C5:4
def sA = E4+A4+C#5:4
def sAm = E4+A4+C5:4
def sGm = D4+G4+Bb4:4
// ---- ドラム（16分）
def e1 = k h o h k+s h o h k h o h k+s h o h
def e2 = k h o h k+s h o h k h o k k+s h s s
def eY = k+y h o h k+s h o h k h o h k+s h o h
def eF = k - s - k - s s t t t t l l l l
def eI = k - o - k - o - k - o - k - o -
def eA = $eY | $e1 | $e1 | $e2 | $e1 | $e1 | $e1 | $eF |
// ---- 旋律
def mR = D6:0.5 D6:0.5 A5:0.5 D6:0.5 F6:0.5 E6:0.5 D6:0.5 A5:0.5 | D6:0.5 D6:0.5 Bb5:0.5 D6:0.5 F6:0.5 E6:0.5 D6:0.5 Bb5:0.5 | E6:0.5 E6:0.5 C6:0.5 E6:0.5 G6:0.5 F6:0.5 E6:0.5 C6:0.5 | E6:0.5 C#6:0.5 A5:0.5 C#6:0.5 E6:1 A6:1 |
def mA = A5:1 A5:0.5 D6:1 C6:0.5 A5:1 | Bb5:1 Bb5:0.5 D6:1 C6:0.5 Bb5:1 | C6:1 C6:0.5 E6:1 D6:0.5 C6:1 | A5:1.5 C6:0.5 E6:2 | D6:1 D6:0.5 F6:1 E6:0.5 D6:1 | D6:1 D6:0.5 F6:1 G6:0.5 F6:1 | E6:1 E6:0.5 G6:1 F6:0.5 E6:1 | E6:1 C#6:1 A5:1 E6:1 |
def mP = G5:1 Bb5:1 D6:2 | A5:1 C6:1 E6:2 | Bb5:1 D6:1 F6:1 Bb6:1 | A6:1 G6:1 E6:1 C#6:1 |
def mC = F6:1.5 D6:0.5 F6:1 G6:1 | G6:1.5 E6:0.5 G6:1 A6:1 | A6:2 F6:1 D6:1 | A5:0.5 D6:0.5 F6:0.5 A6:0.5 F6:2 | F6:1.5 D6:0.5 F6:1 G6:1 | G6:1.5 E6:0.5 G6:1 Bb6:1 | A6:1 F6:0.5 D6:0.5 F6:1 A6:1 |
def mO = D6:0.5 D6:0.5 A5:0.5 D6:0.5 F6:1 A6:1 | D6!:4 |

// リフ 8｜A 8｜つなぎ 4｜サビ 8｜リフ 4｜サビ 8｜おわり 2
@riff brass vol=0.5 rev=0.25 dly=0.15
$mR $mR -:32 | -:16 | -:32 | $mR -:32 | -:8 |

@lead lead vol=0.46 rev=0.25 dly=0.2
-:32 | $mA $mP $mC A6:0.5 G6:0.5 E6:0.5 C#6:0.5 E6:2 | -:16 | $mC D6:1 F6:1 A6:2 | $mO

@lay saw vol=0.2 rev=0.25 pan=0.25 det=9 cut=5200
$mR $mR $mA $mP $mC A6:0.5 G6:0.5 E6:0.5 C#6:0.5 E6:2 | $mR $mC D6:1 F6:1 A6:2 | $mO

@pad strings vol=0.26 rev=0.45 pan=-0.2
-:16 | $sDm | $sBb | $sC | $sA |
$sDm | $sBb | $sC | $sAm | $sDm | $sBb | $sC | $sA |
$sGm | $sAm | $sBb | $sA |
$sBb | $sC | $sDm | $sDm | $sBb | $sC | $sDm | $sA |
$sDm | $sBb | $sC | $sA |
$sBb | $sC | $sDm | $sDm | $sBb | $sC | $sDm | $sDm |
$sDm | $sDm |

@bass fmbass len=0.5 vol=0.5
$bD | $bBb | $bC | $bA | $bD | $bBb | $bC | $bA |
$bD | $bBb | $bC | $bA | $bD | $bBb | $bC | $bA |
$bG | $bA | $bBb | $bA |
$bBb | $bC | $bD | $bD | $bBb | $bC | $bD | $bA |
$bD | $bBb | $bC | $bA |
$bBb | $bC | $bD | $bD | $bBb | $bC | $bD | $bD |
$bD | D2:4 |

@drums drums len=0.25 vol=0.52
[$eI |]*4 $e1 | $e1 | $e1 | $eF |
$eA
$e1 | $e1 | $e2 | $eF |
$eA
$eY | $e1 | $e1 | $eF |
$eA
$eY | k+y:4 |
`
});
