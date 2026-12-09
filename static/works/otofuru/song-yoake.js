/* 音ゲー「オトフル」の曲。トランス（4つ打ち、裏打ちの低音、分散和音、長い溜めから広がる旋律）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'yoake', title: '夜明けまで138', kind: 'トランス', cat: 'テクノ', bpm: 138, meter: 4,
  melody: ['plk','lead'], layer: ['lead2'], drums: 'drums', lyrics: null, extra: ['bass'], extraGrid: 0.5,
  preview: [80, 32],
  light: [[0,.05],[16,.2],[46,.25],[48,.1],[72,.3],[79,.6],[80,1],[144,1],[146,.5],[160,.3]],
  sky: {a:['#03051a','#0a1040','#1a1a5a','#03051a'], b:['#ff7a3a','#ffb86a','#fff5c8','#5a2a6a'], glow:'#ffd9a0', rain:'#8ab4ff', fall:1.0},
  text: `title 夜明けまで138
tempo 138
reverb 3.2
delay 0.75

// ---- 分散和音（16分）
def rAm = [A3 E4 A4 E4]*4
def rF = [A3 F4 A4 F4]*4
def rC = [G3 E4 G4 E4]*4
def rG = [G3 D4 G4 D4]*4
def rcyc = $rAm | $rF | $rC | $rG |
// ---- 和音
def pcyc = A3+C4+E4:4 | F3+A3+C4:4 | G3+C4+E4:4 | G3+B3+D4:4 |
// ---- 低音（裏打ち）
def ocyc = - A1 - A1 - A1 - A1 | - F1 - F1 - F1 - F1 | - C2 - C2 - C2 - C2 | - G1 - G1 - G1 - G1 |
// ---- ドラム（16分）
def r1 = k h o h k+c h o h k h o h k+c h o h
def rY = k+y h o h k+c h o h k h o h k+c h o h
def rK = k - - - k - - - k - - - k - - -
def rO = k - o - k - o - k - o - k - o -
def rR = s?? s?? s?? s?? s? s? s? s? s s s s s! s! s! s!
// ---- 山の旋律（はじめの6小節）
def mD = E6:0.75 E6:0.75 C6:0.5 E6:0.75 A6:0.75 G6:0.5 | F6:0.75 F6:0.75 C6:0.5 F6:0.75 A6:0.75 G6:0.5 | E6:0.75 E6:0.75 C6:0.5 E6:0.75 G6:0.75 E6:0.5 | D6:0.75 D6:0.75 B5:0.5 D6:1 G6:1 | E6:0.75 E6:0.75 C6:0.5 E6:0.75 A6:0.75 G6:0.5 | F6:0.75 F6:0.75 C6:0.5 F6:0.75 A6:0.75 B6:0.5 |
def mAll = -:16 | -:32 | E6:1.5 C6:1.5 A5:1 | C6:1.5 A5:1.5 F5:1 | E6:1.5 C6:1.5 G5:1 | D6:2 B5:2 | E6:1.5 C6:1.5 A5:1 | F6:1.5 C6:1.5 A5:1 | G6:1.5 E6:1.5 C6:1 | D6:1 G6:1 B6:2 | $mD G6:1 E6:0.5 C6:0.5 E6:1 G6:1 | B6:1.5 G6:0.5 D6:2 | $mD G6:0.5 E6:0.5 C6:0.5 E6:0.5 G6:0.5 E6:0.5 C6:0.5 E6:0.5 | B6:1 D6:1 G6:2 | A6:2 E6:2 | C6:2 A5:2 | E5:2 A5:2 | A5!:4 |

// 前奏4｜A 8｜溜め 8｜山 16｜後奏4
@plk pluck len=0.5 vol=0.6 rev=0.35 dly=0.3
A5:2 E5:2 | A5:2 C6:2 | G5:2 E5:2 | G5:1 B5:1 D6:2 |
E5 A5 C6 A5 E5 A5 C6 E6 | F5 A5 C6 A5 F5 A5 C6 F6 | E5 G5 C6 G5 E5 G5 C6 E6 | D5 G5 B5 G5 D6:1 B5:1 |
E5 A5 C6 A5 E5 A5 C6 E6 | F5 A5 C6 A5 F5 A5 C6 F6 | E5 G5 C6 G5 E5 G5 C6 E6 | D5 G5 B5 D6 G6:2 |
-:32 | -:64 | -:16 |

@lead lead vol=0.46 rev=0.4 dly=0.3
$mAll

@lead2 saw vol=0.18 rev=0.4 pan=0.3 det=10 cut=5000
$mAll

@arp pluck len=0.25 vol=0.26 rev=0.3 dly=0.25 pan=-0.3
[$rcyc]*3
-:32 |
[$rcyc]*4
$rAm | $rF | $rG | A3+E4+A4:4 |

@pad pad vol=0.26 rev=0.6 pan=0.15
-:16 |
[$pcyc]*8
A3+C4+E4:4 | F3+A3+C4:4 | G3+B3+D4:4 | A3+C4+E4:4 |

@bass bass len=0.5 vol=0.52
$ocyc
$ocyc $ocyc
A1:4 | F1:4 | C2:4 | G1:4 | A1:4 | F1:4 | C2:4 | G1:4 |
[$ocyc]*4
A1:4 | F1:4 | G1:4 | A1:4 |

@drums drums len=0.25 vol=0.5
[$rK |]*2 [$rO |]*2
$rY | [$r1 |]*7
-:16 | [$rK |]*3 $rR |
$rY | [$r1 |]*7 $rY | [$r1 |]*6 $rR |
k+y:4 | $rK | $rK | k+y:4 |
`
});
