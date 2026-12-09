/* 音ゲー「オトフル」の曲 3。3拍子のオルゴール。旋律・伴奏とも、このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'neji', title: 'ねじまき人形', kind: 'オルゴールのワルツ（3拍子）', cat: 'うた', bpm: 132, meter: 3,
  melody: ['mb'], drums: 'drums', lyrics: null, extra: ['harp'], extraGrid: 1,
  preview: [48, 24],
  light: [[0,.1],[44,.1],[52,.6],[92,.6],[100,.25],[144,.8]],
  sky: {a:['#04121a','#0a2430','#12323c','#04121a'], b:['#123a52','#3d6f7c','#cfe8ff','#1b3d4a'], glow:'#ffe6a8', rain:'#9fe0e8', fall:0.25},
  text: `title ねじまき人形
tempo 132
meter 3
reverb 3.2
delay 1.5

// ---- 旋律（4小節ずつ）
def p1 = D5:1 F5:1 A5:1 | A5:2 F5:1 | G5:1 Bb5:1 D6:1 | D6:3 |
def p2 = C#6:1 A5:1 E5:1 | G5:2 E5:1 | F5:1 E5:1 D5:1 | D5:3 |
def p3 = D5:0.5 E5:0.5 F5:1 A5:1 | A5:2 F5:1 | G5:0.5 A5:0.5 Bb5:1 D6:1 | D6:3 |
def p4 = E6:1 C#6:1 A5:1 | G5:1 E5:1 C#5:1 | D5:1 F5:1 A5:1 | D6:3 |
def p5 = F5:2 Bb5:1 | D6:2 Bb5:1 | C6:2 A5:1 | F5:3 |
def p6 = G5:2 Bb5:1 | D6:2 Bb5:1 | A5:1 C#6:1 E6:1 | E6:3 |
def p7 = F5:1 Bb5:1 D6:1 | F6:2 D6:1 | C6:1 A5:1 F5:1 | A5:3 |
def p8 = Bb5:1 G5:1 D5:1 | C#5:1 E5:1 A5:1 | D5:1 F5:1 A5:1 | D6:3 |
// ---- 伴奏（ずん・ちゃっ・ちゃっ）
def wDm = D3:1 F3+A3:1 F3+A3:1
def wGm = G2:1 Bb3+D4:1 Bb3+D4:1
def wA  = A2:1 C#4+E4:1 C#4+E4:1
def wBb = Bb2:1 D4+F4:1 D4+F4:1
def wF  = F2:1 A3+C4:1 A3+C4:1
def secA = $wDm | $wDm | $wGm | $wGm | $wA | $wA | $wDm | $wDm | $wDm | $wDm | $wGm | $wGm | $wA | $wA | $wDm | $wDm |
def secB = $wBb | $wBb | $wF | $wF | $wGm | $wGm | $wA | $wA | $wBb | $wBb | $wF | $wF | $wGm | $wA | $wDm | $wDm |
// ---- 打楽器（8分）
def w1 = k - h - h -
def w2 = k - s - s -

// A 16｜B 16｜A 16
@mb musicbox vol=0.8 rev=0.45 dly=0.15
$p1 $p2 $p3 $p4
$p5 $p6 $p7 $p8
$p1 $p2 $p3 $p4

@hum voicek vol=0.55 rev=0.5 oct=-1 whisper=0.3 air=1
-:48 |
$p5 $p6 $p7 $p8
-:48 |

@harp harp vol=0.42 rev=0.35 pan=-0.15
$secA
$secB
$secA

@pad choir vol=0.2 rev=0.6 pan=0.2
-:48 |
Bb3+D4+F4:6 | A3+C4+F4:6 | G3+Bb3+D4:6 | A3+C#4+E4:6 | Bb3+D4+F4:6 | A3+C4+F4:6 | G3+Bb3+D4:3 | A3+C#4+E4:3 | A3+D4+F4:6 |
-:48 |

@drums drums vol=0.4
[$w1 |]*16
k+y - s - s - | [$w2 |]*15
[$w1 |]*15 k+y:3 |
`
});
