/* 音ゲー「オトフル」の曲。ブレイクコア（とても速い、刻んで並べかえたドラムが主役。叩くのはドラム）。このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'metro', title: 'こわれたメトロノーム', kind: 'ブレイクコア', cat: 'ブレイク', bpm: 200, meter: 4,
  melody: ['brk'], drums: 'brk', lyrics: null, extra: ['lead'], extraGrid: 1,
  preview: [80, 32],
  light: [[0,.05],[14,.2],[16,.45],[46,.5],[48,.3],[78,.5],[80,1],[112,.9],[114,.1],[126,.3],[128,.6],[158,.7],[160,1],[192,1],[200,.6]],
  sky: {a:['#0a0a0a','#1a1a1a','#2a2a2a','#0a0a0a'], b:['#3a3a3a','#ff3a3a','#ffffff','#1a1a1a'], glow:'#ffffff', rain:'#ff4a4a', fall:2.2},
  text: `title こわれたメトロノーム
tempo 200
reverb 1.6
delay 0.5

// ---- 刻んだドラム（16分。1小節ずつ）
def m1 = k - k - s - - s?? - s?? k k s - - -
def m2 = k - k - s - - s?? - s?? k - - - s -
def m3 = k - - k s - k - - k s - k - s s
def m4 = s s s s k - s - s s s s k - s -
def m5 = k - s - k - s - k k s s t t l l
def m6 = k - - - s - - - k - k - s - - -
def m7 = k - - - - - - - s - - - - - - -
def m8 = k - - - - - k - s - - - - - s s
def mS = [s:0.125]*8 s s s s [s:0.125]*8 k - s -
// ---- シンバル
def hz = [z -]*8
def hq = h - - - h - - - h - - - h - - -
// ---- 和音と低音（4小節でひとまわり）
def pcyc = A3+C4+E4:4 | A3+C4+F4:4 | G3+C4+E4:4 | G3+B3+D4:4 |
def bcyc = A1:4 | F1:4 | C2:4 | G1:4 |
// ---- 上で鳴る旋律
def lA = A5:2 E5:2 | F5:2 C6:2 | E5:2 G5:2 | D5:2 B5:2 | A5:2 C6:2 | A5:2 F5:2 | G5:2 E6:2 | D6:2 B5:2 |
def lC = [A5 C6 E6 C6]*2 | [A5 C6 F6 C6]*2 | [G5 C6 E6 C6]*2 | [G5 B5 D6 B5]*2 |

// 前奏4｜A 8｜B 8｜山 8｜止まる所 4｜A 8｜山 8｜おわり 2
@brk drums len=0.25 vol=0.56 drive=0.3
$m7 | $m7 | $m7 | $m5 |
$m6 | $m6 | $m6 | $m2 | $m6 | $m6 | $m1 | $m5 |
$m7 | $m8 | $m7 | $m8 | $m7 | $m8 | $m7 | $mS |
$m1 | $m3 | $m1 | $m4 | $m1 | $m3 | $m2 | $m5 |
k+y:4 | -:4 | $m4 | $mS |
$m1 | $m2 | $m1 | $m3 | $m1 | $m2 | $m3 | $m5 |
$m1 | $m3 | $m1 | $m4 | $m3 | $m4 | $m1 | $m5 |
$m1 | k+y:4 |

@hat drums len=0.25 vol=0.34
-:16 |
[$hz |]*8
[$hq |]*8
[$hz |]*8
-:16 |
[$hz |]*8
[$hz |]*8
$hz | -:4 |

@lead pulse len=0.5 vol=0.36 rev=0.25 dly=0.25
A5:4 | E5:4 | A5:2 C6:2 | E6:2 B5:2 |
$lA
C6:1 B5:1 A5:2 | A5:1 G5:1 F5:2 | G5:1 E5:1 C6:2 | B5:1 D6:1 G5:2 | E6:1 D6:1 C6:2 | C6:1 A5:1 F6:2 | E6:1 C6:1 G6:2 | D6:1 G6:1 B6:2 |
$lC $lC
A6:4 | -:4 | E6:2 C6:2 | A5:1 C6:1 E6:1 A6:1 |
$lA
$lC $lC
A5:2 E6:2 | A6!:4 |

@pad strings vol=0.3 rev=0.5 pan=0.2
$pcyc
$pcyc $pcyc
$pcyc $pcyc
$pcyc $pcyc
A3+C4+E4:8 | -:8 |
$pcyc $pcyc
$pcyc $pcyc
A3+C4+E4:4 | A3+C4+E4:4 |

@bass reese vol=0.75 cut=800
-:16 |
$bcyc $bcyc
$bcyc $bcyc
$bcyc $bcyc
A1:4 | -:12 |
$bcyc $bcyc
$bcyc $bcyc
A1:4 | A1:4 |
`
});
