/* 音ゲー「オトフル」の曲 2。歌のないテクノ。旋律・伴奏とも、このゲームのために書いたもの */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'neon', title: 'ネオン・ドリフト', kind: 'テクノ', cat: 'テクノ', bpm: 156, meter: 4,
  melody: ['lead'], drums: 'drums', lyrics: null, extra: ['bass'], extraGrid: 1,
  preview: [112, 32],
  light: [[0,0],[44,.1],[52,.5],[80,.3],[108,.4],[116,1],[160,1]],
  sky: {a:['#0a0618','#170b33','#2a0f4a','#0a0618'], b:['#1b1464','#5a1f9a','#ff4fc3','#2a0f4a'], glow:'#ff5fd2', rain:'#7df9ff', fall:1.6},
  text: `title ネオン・ドリフト
tempo 156
reverb 1.8
delay 0.75

// ---- 旋律（8小節。終わりの小節だけ、あとで足す）
def mA = E5:0.5 G5:0.5 B5:1 A5:0.5 G5:0.5 E5:1 | E5:0.5 G5:0.5 C6:1 B5:0.5 G5:0.5 E5:1 | D5:0.5 F#5:0.5 A5:1 G5:0.5 F#5:0.5 D5:1 | B4:0.5 D5:0.5 F#5:1 B5:2 | E5:0.5 G5:0.5 B5:1 A5:0.5 G5:0.5 E5:1 | G5:0.5 C6:0.5 E6:1 D6:0.5 C6:0.5 G5:1 | A5:0.5 D6:0.5 F#6:1 E6:0.5 D6:0.5 A5:1 |
def mB = G5:1.5 E5:0.5 G5:1 C6:1 | A5:1.5 F#5:0.5 A5:1 D6:1 |
// ---- 分散和音（16分）
def rEm = [E4 B4 E5 B4]*4
def rC  = [E4 G4 C5 G4]*4
def rD  = [D4 A4 D5 A4]*4
def rBm = [D4 F#4 B4 F#4]*4
// ---- 低音（8分）
def qEm = [E2 E2 E3 E2]*2
def qC  = [C2 C2 C3 C2]*2
def qD  = [D2 D2 D3 D2]*2
def qBm = [B1 B1 B2 B1]*2
// ---- ドラム（16分）
def tI = k - - - k - - - k - - - k - h h
def t1 = k - h - s - h - k - h k s - h -
def tY = k+y - h - s - h - k - h k s - h -
def tF = k - h - s - h - s s - s t t l l

// 前奏4｜A 8｜B 8｜A 8｜A' 8｜後奏4
@lead lead vol=0.5 rev=0.25 dly=0.25 glide=0.02
E5:4 | B5:4 | G5:4 | A5:2 D6:2 |
$mA B5:3 -:1 |
$mB B5:1 G5:1 E5:1 G5:1 | B5:2 E6:2 |
$mB E6:0.5 D6:0.5 B5:0.5 G5:0.5 E6:0.5 D6:0.5 B5:0.5 G5:0.5 | E6:3 -:1 |
$mA B5:3 -:1 |
$mA B5:2 E6:2 |
E6:0.5 B5:0.5 G5:0.5 E5:0.5 E6:0.5 B5:0.5 G5:0.5 E5:0.5 | C6:0.5 G5:0.5 E5:0.5 C5:0.5 C6:0.5 G5:0.5 E5:0.5 C5:0.5 |
D6:0.5 A5:0.5 F#5:0.5 D5:0.5 D6:0.5 A5:0.5 F#5:0.5 D5:0.5 | E5!:4 |

@arp square len=0.25 vol=0.16 rev=0.2 dly=0.2 pan=0.3 cut=3200
$rEm | $rEm | $rC | $rD |
$rEm | $rC | $rD | $rBm | $rEm | $rC | $rD | $rBm |
$rC | $rD | $rEm | $rEm | $rC | $rD | $rEm | $rEm |
$rEm | $rC | $rD | $rBm | $rEm | $rC | $rD | $rBm |
$rEm | $rC | $rD | $rBm | $rEm | $rC | $rD | $rBm |
$rEm | $rC | $rD | E4:4 |

@pad pad vol=0.22 rev=0.5 pan=-0.2
E4+G4+B4:8 | E4+G4+C5:4 | D4+F#4+A4:4 |
-:32 |
E4+G4+C5:4 | D4+F#4+A4:4 | E4+G4+B4:8 | E4+G4+C5:4 | D4+F#4+A4:4 | E4+G4+B4:8 |
-:32 |
E4+G4+B4:4 | E4+G4+C5:4 | D4+F#4+A4:4 | D4+F#4+B4:4 | E4+G4+B4:4 | E4+G4+C5:4 | D4+F#4+A4:4 | D4+F#4+B4:4 |
E4+G4+B4:4 | E4+G4+C5:4 | D4+F#4+A4:4 | E4+G4+B4:4 |

@bass acid len=0.5 vol=0.5
$qEm | $qEm | $qC | $qD |
$qEm | $qC | $qD | $qBm | $qEm | $qC | $qD | $qBm |
$qC | $qD | $qEm | $qEm | $qC | $qD | $qEm | $qEm |
$qEm | $qC | $qD | $qBm | $qEm | $qC | $qD | $qBm |
$qEm | $qC | $qD | $qBm | $qEm | $qC | $qD | $qBm |
$qEm | $qC | $qD | E2:4 |

@drums drums len=0.25 vol=0.55
[$tI |]*3 $tF |
$tY | [$t1 |]*6 $tF |
$tY | [$t1 |]*6 $tF |
$tY | [$t1 |]*6 $tF |
$tY | [$t1 |]*6 $tF |
$tY | $t1 | $t1 | k+y:4 |
`
});
