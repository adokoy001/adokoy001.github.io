/* 音ゲー「オトフル」の曲。エレクトロスウィング（跳ねるブラスのリフ、裏で刻むピアノ、4つ打ち）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'buriki', title: 'ブリキの紳士', kind: 'エレクトロスウィング', cat: 'グルーヴ', bpm: 128, meter: 4,
  melody: ['horn'], drums: 'drums', lyrics: null, extra: ['pno'], extraGrid: 0.5,
  preview: [16, 32],
  light: [[0,.15],[14,.25],[16,.7],[46,.7],[48,.5],[78,.6],[80,1],[112,.6],[128,.3]],
  sky: {a:['#0c0a04','#221a08','#3a2c0c','#0c0a04'], b:['#6a4a12','#e0a83a','#fff3c0','#3a2a10'], glow:'#ffe08a', rain:'#e8d8a0', fall:1.0},
  text: `title ブリキの紳士
tempo 128
swing 0.3
reverb 1.6
delay 0.75

// ---- ピアノの刻み（裏）
def pG = - G4+Bb4+D5 - G4+Bb4+D5 - G4+Bb4+D5 - G4+Bb4+D5
def pC = - G4+C5+Eb5 - G4+C5+Eb5 - G4+C5+Eb5 - G4+C5+Eb5
def pD = - F#4+A4+C5 - F#4+A4+C5 - F#4+A4+C5 - F#4+A4+C5
def pE = - G4+Bb4+Eb5 - G4+Bb4+Eb5 - G4+Bb4+Eb5 - G4+Bb4+Eb5
def pB = - F4+Bb4+D5 - F4+Bb4+D5 - F4+Bb4+D5 - F4+Bb4+D5
def pCD = - G4+C5+Eb5 - G4+C5+Eb5 - F#4+A4+C5 - F#4+A4+C5
def pA = $pG | $pG | $pC | $pC | $pD | $pD | $pG | $pD |
// ---- 低音（根音と5度）
def bG = G2 D3 G2 D3
def bC = C3 G2 C3 G2
def bD = D3 A2 D3 A2
def bE = Eb2 Bb2 Eb2 Bb2
def bB = Bb2 F2 Bb2 F2
def bA = $bG | $bG | $bC | $bC | $bD | $bD | $bG | $bD |
// ---- ドラム（8分。裏は後ろへずれる）
def s1 = k o k+c o k o k+c o
def sF = k o k+c o k s s s
def sI = k - k - k - k -
// ---- 旋律
def mA = G5:0.5 Bb5:0.5 D6:1 Bb5:0.5 G5:0.5 D5:1 | G5:0.5 Bb5:0.5 D6:0.5 G6:0.5 F6:1 D6:1 | C6:0.5 Eb6:0.5 G6:1 Eb6:0.5 C6:0.5 G5:1 | Eb6:1 D6:0.5 C6:0.5 G5:2 | A5:0.5 C6:0.5 D6:1 F#6:0.5 D6:0.5 C6:1 | F#6:1 D6:1 C6:1 A5:1 | Bb5:0.5 D6:0.5 G6:1 D6:0.5 Bb5:0.5 G5:1 | D6:1 C6:0.5 A5:0.5 F#5:2 |

// 前奏4｜A 8｜B 8｜A 8｜後奏4
@horn brass vol=0.6 rev=0.25 dly=0.12
G5:1 -:1 Bb5:1 -:1 | D6:1 -:1 G6:2 | F#6:1 D6:1 C6:1 A5:1 | D6:2 -:2 |
$mA
G5:1 Bb5:1 Eb6:1.5 D6:0.5 | D6:1 Bb5:1 F5:2 | Eb6:1 C6:0.5 G5:0.5 C6:1 Eb6:1 | D6:1 F#6:1 A6:2 |
G6:1 Eb6:0.5 Bb5:0.5 Eb6:1 G6:1 | F6:1 D6:0.5 Bb5:0.5 D6:1 F6:1 | Eb6:0.5 D6:0.5 C6:1 D6:0.5 C6:0.5 A5:1 | G5:1 Bb5:1 D6:1 G6:1 |
$mA
G5:0.5 Bb5:0.5 D6:1 Bb5:0.5 G5:0.5 D5:1 | C6:0.5 Eb6:0.5 G6:1 Eb6:1 C6:1 | D6:1 F#6:1 A6:1 F#6:1 | G6!:4 |

@sax sax vol=0.3 rev=0.35 pan=0.25
-:16 | -:32 |
Bb4:4 | Bb4:4 | C5:4 | D5:4 | Bb4:4 | D5:4 | C5:2 C5:2 | D5:4 |
-:32 |
D5:4 | Eb5:4 | F#5:4 | G5:4 |

@pno piano len=0.5 vol=0.4 rev=0.25 pan=-0.25
$pG | $pG | $pD | $pD |
$pA
$pE | $pB | $pC | $pD | $pE | $pB | $pCD | $pG |
$pA
$pG | $pC | $pD | G4+Bb4+D5:4 |

@bass bass vol=0.58
$bG | $bG | $bD | $bD |
$bA
$bE | $bB | $bC | $bD | $bE | $bB | C3 G2 D3 A2 | $bG |
$bA
$bG | $bC | $bD | G2:4 |

@drums drums len=0.5 vol=0.5
$sI | $sI | $sI | $sF |
[$s1 |]*7 $sF |
[$s1 |]*7 $sF |
[$s1 |]*7 $sF |
$s1 | $s1 | $sF | k+y:4 |
`
});
