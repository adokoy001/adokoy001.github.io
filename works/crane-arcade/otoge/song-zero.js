/* 音ゲー「オトフル」の曲 4。歌つきのロック。詞・旋律・伴奏とも、このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'zero', title: 'ゼロから、はしれ', kind: '歌つきロック', cat: 'うた', bpm: 168, meter: 4,
  melody: ['uta', 'solo'], drums: 'drums', lyrics: 'uta', extra: ['gtrL','gtrR'], extraGrid: 1,
  preview: [48, 32],
  light: [[0,0],[44,.1],[50,.7],[80,.7],[84,.3],[94,.3],[98,1],[144,1]],
  sky: {a:['#140707','#2a0e10','#3a1512','#140707'], b:['#4a1a2a','#a8433a','#ffb347','#4a2418'], glow:'#ff7a4a', rain:'#ffe08a', fall:1.3},
  text: `title ゼロから、はしれ
tempo 168
reverb 1.6
delay 0.75

// ---- リズムギター（8分。? は刻み、! は強く）
def gE = [E2? E2? E2+B2! E2?]*2
def gC = [C3? C3? C3+G3! C3?]*2
def gG = [G2? G2? G2+D3! G2?]*2
def gD = [D3? D3? D3+A3! D3?]*2
def oC = C3+G3:1.5 C3+G3:1.5 C3+G3:1
def oD = D3+A3:1.5 D3+A3:1.5 D3+A3:1
def oE = E2+B2+E3:1.5 E2+B2+E3:1.5 E2+B2+E3:1
def gtr = $gE | $gE | $gE | $gE | $gE | $gC | $gG | $gD | $gE | $gC | $gG | $gD | $oC | $oD | $oE | $oE | $oC | $oD | $oE | $oE | $gE | $gE | $gE | $gE | $oC | $oD | $oE | $oE | $oC | $oD | $oE | $oE | $gE | $gE | $gE | E2+B2+E3!:4 |
// ---- 低音
def zE = [E1]*8
def zC = [C2]*8
def zG = [G1]*8
def zD = [D2]*8
// ---- リードギターの旋律（前奏・間奏・後奏）
def sA = E5:0.5 G5:0.5 B5:1 A5:0.5 G5:0.5 E5:1 | D5:0.5 E5:0.5 G5:1 E5:2 | E5:0.5 G5:0.5 B5:1 D6:0.5 B5:0.5 G5:1 |
// ---- ドラム（8分）
def rk  = k h s h k k s h
def rc  = k o s o k k s o
def rcy = k+y o s o k k s o
def rf  = k h s h s s t l

// 前奏4｜うた 8｜サビ 8｜間奏4｜サビ 8｜後奏4
@uta voiceh vol=1.25 rev=0.25 reg=mix edge=0.5
-:16 |
E4:1 G4:1 A4:1 B4:1 | B4:1.5 A4:0.5 G4:2 |
よあけのまちを
B4:1 D5:1 D5:1 B4:1 | A4:1.5 B4:0.5 A4:2 |
かけぬけてゆく
E4:1 G4:1 A4:1 B4:1 | C5:1.5 B4:0.5 G4:2 |
かぜよりはやく
B4:1 D5:1 E5:1 D5:1 | D5:1 B4:2 -:1 |
ふりむかずに
E5:1.5 E5:0.5 D5:1 E5:1 | F#5!:1.5 D5:0.5 A4:2 |
はしりだせ いま
G5:1 E5:1 B4:1 E5:1 | E5:3 -:1 |
【叫0.4】そのさきへ
E5:1.5 E5:0.5 D5:1 E5:1 | F#5!:1.5 D5:0.5 A4:2 |
まよわずに いけ
G5:1 E5:1 B4:1 E5:1 | G5!:3 -:1 |
【叫0.6鋭】どこまでも
-:16 |
E5:1.5 E5:0.5 D5:1 E5:1 | F#5!:1.5 D5:0.5 A4:2 |
はしりだせ いま
G5:1 E5:1 B4:1 E5:1 | E5:3 -:1 |
【叫0.4】そのさきへ
E5:1.5 E5:0.5 D5:1 E5:1 | F#5!:1.5 D5:0.5 A4:2 |
まよわずに いけ
G5:1 E5:1 B4:1 E5:1 | G5!:3 -:1 |
【叫0.6鋭】どこまでも
-:16 |

@solo rockgtr vol=0.5 amp=0.8 fb=0.3 dly=0.2 rev=0.25
$sA A5:1 B5:3 |
-:32 | -:32 |
$sA A5:1 B5:3 |
-:32 |
$sA E6!:4 |

@gtrL rockgtr len=0.5 vol=0.36 pan=-0.45
$gtr
@gtrR rockgtr len=0.5 vol=0.36 pan=0.45 det=7
$gtr

@bass bass len=0.5 vol=0.55
$zE | $zE | $zE | $zE |
$zE | $zC | $zG | $zD | $zE | $zC | $zG | $zD |
$zC | $zD | $zE | $zE | $zC | $zD | $zE | $zE |
$zE | $zE | $zE | $zE |
$zC | $zD | $zE | $zE | $zC | $zD | $zE | $zE |
$zE | $zE | $zE | E1:4 |

@drums drums vol=0.6
$rcy | $rk | $rk | $rf |
$rcy | [$rk |]*6 $rf |
$rcy | [$rc |]*6 $rf |
$rcy | $rk | $rk | $rf |
$rcy | [$rc |]*6 $rf |
$rcy | $rc | $rc | k+y:4 |
`
});
