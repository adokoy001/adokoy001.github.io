/* 音ゲー「オトフル」の曲。ジャズ（スウィングする8分音符。ピアノ・歩く低音・ライドシンバルの三人。ヘ調のブルース）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'kasa', title: '傘とウッドベース', kind: 'ジャズ', cat: 'グルーヴ', bpm: 138, meter: 4,
  melody: ['pno'], drums: 'drums', lyrics: null, extra: ['comp'], extraGrid: 1,
  preview: [64, 32],
  light: [[0,.1],[14,.2],[16,.45],[62,.5],[64,.85],[110,.9],[112,.6],[158,.6],[160,.4],[176,.2]],
  sky: {a:['#0a0806','#1c140c','#2e2012','#0a0806'], b:['#3a2a1a','#b8853a','#ffe9b8','#2a1f14'], glow:'#ffd08a', rain:'#c8c0b0', fall:0.9},
  text: `title 傘とウッドベース
tempo 138
swing 0.33
reverb 1.8
delay 0.75

// ---- 左手の和音（1拍めと、2拍めの裏）
def vF = Eb4+A4+D5:1.5 Eb4+A4+D5:0.5 -:2
def vBb = Ab3+D4+G4:1.5 Ab3+D4+G4:0.5 -:2
def vD = C4+F#4+B4:1.5 C4+F#4+B4:0.5 -:2
def vG = F4+Bb4+D5:1.5 F4+Bb4+D5:0.5 -:2
def vC = E4+Bb4+D5:1.5 E4+Bb4+D5:0.5 -:2
def vFD = Eb4+A4+D5:1.5 -:0.5 C4+F#4+B4:1.5 -:0.5
def vGC = F4+Bb4+D5:1.5 -:0.5 E4+Bb4+D5:1.5 -:0.5
def vcyc = $vF | $vBb | $vF | $vF | $vBb | $vBb | $vF | $vD | $vG | $vC | $vFD | $vGC |
// ---- 歩く低音（4分）
def wcyc = F2 A2 C3 D3 | Bb2 D3 F3 D3 | F2 G2 A2 C3 | F3 Eb3 D3 C3 | Bb2 C3 D3 F3 | Bb2 Ab2 G2 Gb2 | F2 A2 C3 A2 | D3 C3 A2 F#2 | G2 Bb2 D3 F3 | C3 Bb2 G2 E2 | F2 A2 D3 F#2 | G2 Bb2 C3 E2 |
// ---- ドラム（8分。裏は後ろへずれる）
def j1 = z - z+h z z - z+h z
def j2 = z - z+h z z s?? z+h z
def jF = z - z+h z s s?? s s
def jcyc = $j1 | $j2 | $j1 | $j2 | $j1 | $j2 | $j1 | $j2 | $j1 | $j2 | $j1 | $jF |
// ---- テーマ（12小節）
def mH = F5:0.5 Ab5:0.5 A5:1 C6:0.5 D6:0.5 C6:1 | F5:0.5 Ab5:0.5 Bb5:1 D6:0.5 F6:0.5 D6:1 | F5:0.5 Ab5:0.5 A5:1 C6:0.5 D6:0.5 C6:1 | A5:0.5 C6:0.5 Eb6:1 D6:0.5 C6:0.5 A5:1 | Bb5:0.5 D6:0.5 F6:1 Ab6:0.5 G6:0.5 F6:1 | D6:0.5 F6:0.5 Ab6:1 F6:0.5 D6:0.5 Bb5:1 | F5:0.5 Ab5:0.5 A5:1 C6:0.5 D6:0.5 C6:1 | C6:0.5 A5:0.5 F#5:1 A5:1 D6:1 | Bb5:0.5 D6:0.5 F6:1 D6:0.5 Bb5:0.5 G5:1 | G5:0.5 Bb5:0.5 C6:1 E6:0.5 D6:0.5 C6:1 | A5:1 C6:1 A5:0.5 F#5:0.5 D5:1 | G5:0.5 Bb5:0.5 D6:1 C6:0.5 Bb5:0.5 G5:1 |

// 前奏4｜テーマ 12｜アドリブ 12｜テーマ 12｜おわり 4
@pno piano len=0.5 vol=0.8 rev=0.25
D6:1 Bb5:1 G5:2 | E6:1 C6:1 G5:2 | D6:1 Bb5:1 G5:1 Bb5:1 | C6:1 E6:1 G6:2 |
$mH
C6 A5 F5 A5 C6 D6 Eb6 E6 | F6:1 D6 Bb5 Ab5:1 F5:1 | A5:1/3 C6:1/3 F6:1/3 A6:1 G6 F6 D6:1 | Eb6 D6 C6 A5 F5:1 -:1 |
Bb5 D6 F6 Ab6 Bb6:1 Ab6:1 | F6 D6 Bb5 Ab5 F5 Ab5 Bb5:1 | A5 C6 F6 A6 C6 F6 A6:1 | F#6 Eb6 D6 C6 A5 F#5 D5:1 |
G5 Bb5 D6 F6 A6:1 G6:1 | E6 G6 Bb6:1 G6 E6 C6:1 | F6:1 C6:1 D6:1 F#6:1 | G6 F6 D6 Bb5 C6 E6 G6:1 |
$mH
F5:0.5 Ab5:0.5 A5:1 C6:0.5 D6:0.5 C6:1 | F6:1 D6:1 C6:1 A5:1 | G5:0.5 Bb5:0.5 D6:1 E6:1 C6:1 | F6!:4 |

@comp piano vol=0.36 rev=0.25 pan=-0.2
$vG | $vC | $vG | $vC |
$vcyc $vcyc $vcyc
$vF | $vF | $vGC | Eb4+A4+D5:4 |

@bass bass vol=0.6
G2 Bb2 D3 F3 | C3 Bb2 G2 E2 | G2 A2 Bb2 D3 | C3 D3 E3 C3 |
$wcyc $wcyc $wcyc
F2 A2 C3 D3 | F3 Eb3 D3 C3 | G2 Bb2 C3 E2 | F2:4 |

@drums drums len=0.5 vol=0.42
$j1 | $j1 | $j1 | $jF |
$jcyc $jcyc $jcyc
$j1 | $j2 | $jF | z+k:4 |
`
});
