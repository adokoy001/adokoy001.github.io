/* 音ゲー「オトフル」の曲 6。歌のないリキッド・ドラムンベース（フルートの旋律、ハープの分散和音、半分の速さの静かな所） */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'aqua', title: 'アクアダクト', kind: 'リキッド・ドラムンベース', cat: 'ブレイク', bpm: 172, meter: 4,
  melody: ['fl'], drums: 'drums', lyrics: null, extra: ['ep'],
  preview: [112, 32],
  light: [[0,0],[12,.05],[20,.4],[76,.5],[84,.15],[108,.2],[116,1],[192,1]],
  sky: {a:['#0a0a1e','#141a3c','#1c2452','#0a0a1e'], b:['#27357f','#6d6fd0','#ffb8d9','#2a2a5c'], glow:'#ffb8d9', rain:'#a9b8ff', fall:0.9},
  text: `title アクアダクト
tempo 172
reverb 3.2
delay 0.75

// ---- 和音（2小節ずつ：Bbmaj7 → C6 → Dm7 → Am7）
def eB = Bb3+D4+F4+A4:2.5 Bb3+D4+F4+A4:2.5 Bb3+D4+F4+A4:3
def eC = C4+E4+G4+A4:2.5 C4+E4+G4+A4:2.5 C4+E4+G4+A4:3
def eD = A3+C4+D4+F4:2.5 A3+C4+D4+F4:2.5 A3+C4+D4+F4:3
def eA = A3+C4+E4+G4:2.5 A3+C4+E4+G4:2.5 A3+C4+E4+G4:3
def ecyc = $eB | $eC | $eD | $eA |
def pcyc = Bb3+D4+F4+A4:8 | C4+E4+G4+A4:8 | A3+C4+D4+F4:8 | A3+C4+E4+G4:8 |
// ---- 低音（2小節ずつ）
def bB = Bb1:1.5 Bb1:1.5 Bb1:1 Bb1:2.5 -:0.5 Bb2:1
def bC = C2:1.5 C2:1.5 C2:1 C2:2.5 -:0.5 C3:1
def bD = D2:1.5 D2:1.5 D2:1 D2:2.5 -:0.5 D3:1
def bA = A1:1.5 A1:1.5 A1:1 A1:2.5 -:0.5 A2:1
def bcyc = $bB | $bC | $bD | $bA |
// ---- 分散和音（ハープ、8分）
def hB = [Bb3 D4 F4 A4 D5 A4 F4 D4]*2
def hC = [C4 E4 G4 A4 C5 A4 G4 E4]*2
def hD = [D4 F4 A4 C5 D5 C5 A4 F4]*2
def hA = [A3 C4 E4 G4 A4 G4 E4 C4]*2
def hcyc = $hB | $hC | $hD | $hA |
// ---- 旋律（8小節ずつ）
def mA = D5:2 F5:1 A5:1 | A5:1.5 G5:0.5 F5:2 | E5:2 G5:1 C6:1 | C6:1.5 A5:0.5 G5:2 | F5:2 A5:1 D6:1 | D6:1.5 C6:0.5 A5:2 | G5:1 A5:1 C6:1 A5:1 | E5:3 -:1 |
def mB = D5:0.5 F5:0.5 A5:1 D6:1 A5:1 | A5:1 G5:1 F5:2 | E5:0.5 G5:0.5 C6:1 E6:1 C6:1 | C6:1 A5:1 G5:2 | F5:0.5 A5:0.5 D6:1 F6:1 D6:1 | D6:1 C6:1 A5:2 | G5:0.5 A5:0.5 C6:0.5 A5:0.5 G5:1 E5:1 | D5:3 -:1 |
// ---- ドラム（16分。kit=dnb）
def i1 = - - h - - - h - - - h - - - h h
def e1 = k - h h s - h - h - k h s - h -
def e2 = k - h h s - h s?? h - k h s - k -
def eY = k+y - h h s - h - h - k h s - h -
def eF = k - h h s - h - k - k - s s s s??
def h1 = k - - h - - h - s - - h - - h -
def eS = $eY | $e2 | $e1 | $e2 | $e1 | $e2 | $e1 | $eF |

// 前奏4｜A 8｜A' 8｜静かな所 8（半分の速さ）｜A 8＋A' 8｜後奏4
@fl flute vol=0.62 rev=0.45 dly=0.22
D5:4 | F5:4 | E5:4 | G5:2 C6:2 |
$mA
$mB
F5:4 | D5:4 | G5:4 | E5:4 | A5:4 | F5:4 | G5:2 A5:2 | C6:3 -:1 |
$mA
$mB
D6:2 A5:2 | F5:2 A5:2 | D6:1 C6:1 A5:1 F5:1 | D5!:4 |

@ep epiano vol=0.36 rev=0.4 pan=-0.2 chorus=0.3
$eB | $eC |
[$ecyc]*5
$eD | $eD |

@pad pad vol=0.24 rev=0.6 pan=0.2
Bb3+D4+F4+A4:8 | C4+E4+G4+A4:8 |
[$pcyc]*5
A3+C4+D4+F4:16 |

@harp harp len=0.5 vol=0.3 rev=0.4 dly=0.15 pan=0.3
-:16 | -:32 | -:32 |
$hcyc
[$hcyc]*2
$hD | D4:8 |

@bass reese vol=0.8 cut=900
-:16 |
[$bcyc]*5
$bD | D2:8 |

@sub sub vol=0.5
-:16 |
[$bcyc]*5
$bD | D2:8 |

@drums drums kit=dnb len=0.25 vol=0.95
[$i1 |]*3 $eF |
$eS
$eS
[$h1 |]*7 $eF |
$eS $eS
$eY | $e2 | $e1 | k+y:4 |
`
});
