/* 音ゲー「オトフル」の曲。ユーロビート（ホ短調。16分で駆けるリフ、刻むギター、跳ねる低音）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'throttle', title: '真夜中フルスロットル', kind: 'ユーロビート', cat: 'ユーロビート', bpm: 160, meter: 4,
  melody: ['riff','lead'], layer: ['lay'], drums: 'drums', lyrics: null, extra: ['gtr'], extraGrid: 1,
  preview: [64, 32],
  light: [[0,.25],[30,.5],[32,.3],[62,.5],[64,1],[96,.7],[126,.7],[128,1],[160,1],[168,.8]],
  sky: {a:['#03030f','#080a28','#0f1446','#03030f'], b:['#1a2aff','#3ad0ff','#f0ffff','#141a70'], glow:'#aef4ff', rain:'#ffd24a', fall:2.0},
  text: `title 真夜中フルスロットル
tempo 160
reverb 1.8
delay 0.75

// ---- ギターの刻み（8分）
def gE = [E2+B2? E2+B2? E2+B2 E2+B2?]*2
def gC = [C2+G2? C2+G2? C2+G2 C2+G2?]*2
def gD = [D2+A2? D2+A2? D2+A2 D2+A2?]*2
def gB = [B1+F#2? B1+F#2? B1+F#2 B1+F#2?]*2
// ---- 低音（16分）
def bE = [E2 E2 E3 E2]*4
def bC = [C2 C2 C3 C2]*4
def bD = [D2 D2 D3 D2]*4
def bB = [B1 B1 B2 B1]*4
// ---- 和音
def sEm = E4+G4+B4:4
def sC = E4+G4+C5:4
def sD = D4+F#4+A4:4
def sB = D#4+F#4+B4:4
def sBm = D4+F#4+B4:4
// ---- ドラム（16分）
def e1 = k h o h k+s h o h k h o h k+s h o h
def e2 = k h o h k+s h o h k k o h k+s h s s
def eY = k+y h o h k+s h o h k h o h k+s h o h
def eF = k - s s k - s s t t l l s s s s
def eI = k - o - k - o - k - o - k - o -
def eA = $eY | $e1 | $e1 | $e2 | $e1 | $e1 | $e1 | $eF |
// ---- 旋律
def mR = E6:0.25 D6:0.25 B5:0.5 E6:0.25 D6:0.25 B5:0.5 G5:0.5 B5:0.5 E6:1 | E6:0.25 D6:0.25 C6:0.5 E6:0.25 D6:0.25 C6:0.5 G5:0.5 C6:0.5 E6:1 | F#6:0.25 E6:0.25 D6:0.5 F#6:0.25 E6:0.25 D6:0.5 A5:0.5 D6:0.5 F#6:1 | F#6:0.5 D#6:0.5 B5:0.5 D#6:0.5 F#6:0.5 B6:0.5 F#6:1 |
def mV = B5:1.5 G5:0.5 B5:1 E6:1 | A5:1.5 F#5:0.5 A5:1 D6:1 | G5:1.5 E5:0.5 G5:1 C6:1 | B5:1 D#6:1 F#6:2 | E6:1.5 B5:0.5 E6:1 G6:1 | F#6:1.5 D6:0.5 F#6:1 A6:1 | G6:1 E6:0.5 C6:0.5 E6:1 G6:1 | F#6:0.5 F#6:0.5 F#6:0.5 F#6:0.5 B6:2 |
def mC = G6:1 E6:1 G6:1.5 E6:0.5 | A6:1 F#6:1 A6:1.5 F#6:0.5 | B6:1 F#6:0.5 D6:0.5 F#6:1 B6:1 | G6:1.5 F#6:0.5 E6:2 | G6:1 E6:1 G6:1.5 E6:0.5 | A6:1 F#6:1 A6:1 B6:1 | B6:0.5 G6:0.5 E6:0.5 G6:0.5 B6:0.5 G6:0.5 E6:0.5 B5:0.5 | E6:1 B5:1 E6:2 |
def mO = E6:0.25 D6:0.25 B5:0.5 E6:0.25 D6:0.25 B5:0.5 G5:0.5 B5:0.5 E6:1 | E6!:4 |

// リフ 8｜A 8｜サビ 8｜リフ 8｜サビ 8｜おわり 2
@riff pulse vol=0.4 rev=0.2 dly=0.2
$mR $mR -:32 | -:32 | $mR $mR -:32 | $mO

@lead lead vol=0.46 rev=0.25 dly=0.2
-:32 | $mV $mC -:32 | $mC -:8 |

@lay saw vol=0.2 rev=0.25 pan=0.25 det=9 cut=5200
$mR $mR $mV $mC $mR $mR $mC $mO

@gtr distgtr len=0.5 vol=0.3 pan=-0.3
-:16 | $gE | $gC | $gD | $gB |
$gE | $gD | $gC | $gB | $gE | $gD | $gC | $gB |
$gC | $gD | $gB | $gE | $gC | $gD | $gE | $gE |
$gE | $gC | $gD | $gB | $gE | $gC | $gD | $gB |
$gC | $gD | $gB | $gE | $gC | $gD | $gE | $gE |
$gE | E2+B2!:4 |

@pad strings vol=0.24 rev=0.45 pan=0.2
-:32 |
$sEm | $sD | $sC | $sB | $sEm | $sD | $sC | $sB |
$sC | $sD | $sBm | $sEm | $sC | $sD | $sEm | $sEm |
-:32 |
$sC | $sD | $sBm | $sEm | $sC | $sD | $sEm | $sEm |
$sEm | $sEm |

@bass fmbass len=0.25 vol=0.5
$bE | $bC | $bD | $bB | $bE | $bC | $bD | $bB |
$bE | $bD | $bC | $bB | $bE | $bD | $bC | $bB |
$bC | $bD | $bB | $bE | $bC | $bD | $bE | $bE |
$bE | $bC | $bD | $bB | $bE | $bC | $bD | $bB |
$bC | $bD | $bB | $bE | $bC | $bD | $bE | $bE |
$bE | E2:4 |

@drums drums len=0.25 vol=0.52
[$eI |]*4 $e1 | $e1 | $e1 | $eF |
$eA
$eA
$eA
$eA
$eY | k+y:4 |
`
});
