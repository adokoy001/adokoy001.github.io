/* 音ゲー「オトフル」の曲。和風ロック（民謡の音階。三味線のように刻む撥弦、笛、太鼓、歪んだギター）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'matsuri', title: '祭囃子ブレイカー', kind: '和風ロック', cat: '和風', bpm: 174, meter: 4,
  melody: ['sham'], layer: ['fue'], drums: 'drums', lyrics: null, extra: ['gtrL','gtrR'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.15],[14,.3],[16,.5],[46,.55],[48,.45],[78,.7],[80,1],[112,.6],[126,.7],[128,1],[160,1],[168,.8]],
  sky: {a:['#120604','#2a0e08','#4a1a0c','#120604'], b:['#b3241a','#ff7a2a','#ffe27a','#5a1a10'], glow:'#ffcf5a', rain:'#ff9a6a', fall:1.9},
  text: `title 祭囃子ブレイカー
tempo 174
reverb 1.6
delay 0.5

// ---- ギターの刻み（8分。左右で同じ）
def gE = [E2+B2? E2+B2? E2+B2! E2+B2?]*2
def gD = [D2+A2? D2+A2? D2+A2! D2+A2?]*2
def gC = [C2+G2? C2+G2? C2+G2! C2+G2?]*2
def gB = [B1+F#2? B1+F#2? B1+F#2! B1+F#2?]*2
def gG = [G2+D3? G2+D3? G2+D3! G2+D3?]*2
def gAll = $gE | $gE | $gG | $gE | $gE | $gE | $gG | $gE | $gE | $gD | $gG | $gE | $gC | $gD | $gE | $gE | $gC | $gD | $gB | $gB | $gE | $gD | $gC | $gD | $gE | $gD | $gC | $gE | $gE | $gE | $gG | $gE | $gE | $gD | $gC | $gD | $gE | $gD | $gC | $gE | $gE | E2+B2+E3!:4 |
// ---- ドラム（16分）
def x1 = k - h - s - h - k k h - s - h -
def x2 = k - h - s - h - k k h k s - s -
def xY = k+y - h - s - h - k k h - s - h -
def xT = l - l l t - t t l - l l t t l l
def xI = l - - - l - - - l - l - l l t t
def xM = k - l - s - l l k - l - s - t t
def xA = $xY | $x1 | $x1 | $x2 | $x1 | $x1 | $x1 | $xT |
// ---- 旋律
def mR = E5:0.5 E5:0.5 G5:0.5 A5:0.5 B5:0.5 A5:0.5 G5:0.5 E5:0.5 | D5:0.5 E5:0.5 G5:0.5 E5:0.5 A5:1 B5:1 | B5:0.5 B5:0.5 D6:0.5 E6:0.5 D6:0.5 B5:0.5 A5:0.5 G5:0.5 | A5:0.5 B5:0.5 A5:0.5 G5:0.5 E5:2 |
def mA2 = E6:0.5 E6:0.5 D6:0.5 B5:0.5 D6:0.5 E6:0.5 G6:1 | E6:0.5 D6:0.5 B5:0.5 A5:0.5 B5:1 D6:1 | E6:0.5 G6:0.5 A6:0.5 G6:0.5 E6:0.5 D6:0.5 B5:0.5 D6:0.5 | E6:1 B5:1 E6:2 |
def mB = E6:1.5 D6:0.5 C6:1 G5:1 | D6:1.5 A5:0.5 D6:1 F#6:1 | E6:1 G6:1 B6:2 | A6:0.5 G6:0.5 E6:0.5 D6:0.5 E6:2 | E6:1.5 D6:0.5 C6:1 E6:1 | F#6:1.5 E6:0.5 D6:1 A6:1 | B6:0.5 A6:0.5 F#6:0.5 D#6:0.5 B5:0.5 D#6:0.5 F#6:1 | B5:0.5 B5:0.5 D#6:0.5 D#6:0.5 F#6:0.5 F#6:0.5 B6:1 |
def mC = B5:1 E6:1 G6:1.5 E6:0.5 | A6:1 G6:0.5 E6:0.5 D6:2 | E6:1 G6:1 A6:1.5 G6:0.5 | B6:1 A6:0.5 G6:0.5 A6:2 | B5:1 E6:1 G6:1.5 E6:0.5 | A6:1 G6:0.5 E6:0.5 D6:1 E6:1 | G6:0.5 E6:0.5 G6:0.5 A6:0.5 B6:1 A6:1 | G6:0.5 A6:0.5 G6:0.5 E6:0.5 E6:2 |
def mO = E6:0.5 E6:0.5 G6:0.5 A6:0.5 B6:1 E6:1 | E6!:4 |

// 前奏4｜A 8｜B 8｜サビ 8｜間奏 4｜サビ 8｜おわり 2
@sham guitar vol=0.8 rev=0.2 dly=0.12
$mR $mR $mA2 $mB $mC $mR $mC $mO

@fue flute vol=0.42 rev=0.4 pan=0.2
-:16 | -:32 | -:32 | $mC -:16 | $mC $mO

@gtrL rockgtr len=0.5 vol=0.34 pan=-0.45
$gAll

@gtrR rockgtr len=0.5 vol=0.34 pan=0.45 det=7
$gAll

@bass bass len=0.5 vol=0.52
[E1]*32
[E1]*16 [G1]*8 [E1]*8 [E1]*8 [D2]*8 [G1]*8 [E1]*8
[C2]*8 [D2]*8 [E1]*16 [C2]*8 [D2]*8 [B1]*16
[E1]*8 [D2]*8 [C2]*8 [D2]*8 [E1]*8 [D2]*8 [C2]*8 [E1]*8
[E1]*16 [G1]*8 [E1]*8
[E1]*8 [D2]*8 [C2]*8 [D2]*8 [E1]*8 [D2]*8 [C2]*8 [E1]*8
[E1]*8 E1:4

@drums drums len=0.25 vol=0.55
[$xI |]*3 $xT |
[$xM |]*7 $xT |
$xA
$xA
[$xM |]*3 $xT |
$xA
$xY | k+y:4 |
`
});
