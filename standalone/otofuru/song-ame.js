/* 音ゲー「オトフル」の曲 1。TextScore の譜面（OtoStudio 1.4.2）。詞・旋律・伴奏とも、このゲームのために書いたもの。
   ノーツは、譜面の melody のトラック（歌・旋律）から作る。むずかしい では extra のトラック（伴奏）からも作る */
(window.OTOFURU_SONGS=window.OTOFURU_SONGS||[]).push({
  id: 'ame', title: 'あめのち、ひかり', kind: '歌つきポップ', cat: 'うた', bpm: 140, meter: 4,
  melody: ['uta', 'lead'], drums: 'drums', lyrics: 'uta', extra: ['keys'],
  preview: [64, 32],
  light: [[0,0],[60,0],[68,.55],[94,.55],[102,.22],[124,.22],[134,1],[176,1]],
  sky: {a:['#070d24','#101c44','#16265a','#0a1230'], b:['#2b4a8c','#6f6aa8','#f2a56b','#3b3a6e'], glow:'#ffd27a', rain:'#74d4ff', fall:1},
  text: `title あめのち、ひかり
tempo 140
reverb 2.2
delay 0.75

// ---- 和音（エレピ：付点のリズム）
def cAm = A3+C4+E4:1.5 A3+C4+E4:1.5 A3+C4+E4:1
def cF  = F3+A3+C4:1.5 F3+A3+C4:1.5 F3+A3+C4:1
def cC  = G3+C4+E4:1.5 G3+C4+E4:1.5 G3+C4+E4:1
def cG  = G3+B3+D4:1.5 G3+B3+D4:1.5 G3+B3+D4:1
def cDm = F3+A3+D4:1.5 F3+A3+D4:1.5 F3+A3+D4:1
def cEm = G3+B3+E4:1.5 G3+B3+E4:1.5 G3+B3+E4:1
// ---- 低音（8分）
def bAm = [A1 A1 A2 A1]*2
def bF  = [F1 F1 F2 F1]*2
def bC  = [C2 C2 C3 C2]*2
def bG  = [G1 G1 G2 G1]*2
def bDm = [D2 D2 D3 D2]*2
def bEm = [E2 E2 E3 E2]*2
// ---- 分散和音（サビ）
def aF  = [F4 A4 C5 A4]*2
def aG  = [G4 B4 D5 B4]*2
def aEm = [E4 G4 B4 G4]*2
def aAm = [A4 C5 E5 C5]*2
def aC  = [C5 E5 G5 E5]*2
// ---- ドラム（8分）
def dI  = k - h - k - h h
def d1  = k h s h k k s h
def dF  = k h s h s s t l
def dB1 = k h k h k h k h
def dB3 = k s k s k s k s
def dB4 = s s s s s s t l
def dCy = k+y h s o k k s o
def dC  = k h s o k k s o

// ---- 歌：前奏4｜A 8｜B 4｜サビ 8｜間奏4｜B 4｜サビ 8｜後奏4
@uta voice vol=1.15 rev=0.3 dly=0.08
-:16 |
A4:0.5 A4:0.5 C5:1 B4:0.5 A4:0.5 G4:1 | F4:0.5 A4:0.5 C5:1 A4:2 |
あめのおとが きこえる
G4:0.5 G4:0.5 C5:1 B4:0.5 G4:0.5 E4:1 | D4:0.5 G4:0.5 B4:1 G4:2 |
かさもささず あるいた
A4:0.5 A4:0.5 C5:1 B4:0.5 A4:0.5 G4:1 | F4:0.5 A4:0.5 C5:1 D5:2 |
みずたまりに ゆれてる
D5:0.5 D5:0.5 C5:1 B4:0.5 A4:0.5 G4:1 | B4:3 -:1 |
まちのあかりー
D4:1 F4:1 A4:1 F4:1 | E4:1 G4:1 B4:2 |
とまらないおと
F4:1 A4:1 C5:1 A4:1 | G4:1 B4:1 D5:2 |
かぞえていたら
C5:1.5 C5:0.5 A4:1 C5:1 | D5!:1.5 B4:0.5 G4:2 |
あめのち ひかり
B4:1 B4:0.5 G4:0.5 B4:1 D5:1 | C5:3 -:1 |
くもがきれて
C5:1.5 C5:0.5 A4:1 C5:1 | D5:1.5 B4:0.5 G4:1 B4:1 |
そらのいろが かわ
C5:2 E5!:2 | D5:1 C5:2 -:1 |
るよーー
-:16 |
D4:1 F4:1 A4:1 F4:1 | E4:1 G4:1 B4:2 |
みあげたそらに
F4:1 A4:1 C5:1 A4:1 | G4:1 B4:1 D5:2 |
にじがかかるよ
C5:1.5 C5:0.5 A4:1 C5:1 | D5!:1.5 B4:0.5 G4:2 |
あめのち ひかり
B4:1 B4:0.5 G4:0.5 B4:1 D5:1 | C5:3 -:1 |
きみのこえが
C5:1.5 C5:0.5 A4:1 C5:1 | D5:1.5 B4:0.5 G4:1 B4:1 |
ここまでいまとど
C5:2 E5!:2 | D5:1 C5:2 -:1 |
いたーー
-:16 |

// ---- 旋律（前奏・間奏・後奏）
@lead lead vol=0.42 rev=0.3 dly=0.22 glide=0.02
E5:0.5 A5:0.5 E5:0.5 C5:0.5 E5:1 C5:1 | F5:0.5 A5:0.5 F5:0.5 C5:0.5 F5:1 A5:1 |
E5:0.5 G5:0.5 E5:0.5 C5:0.5 E5:1 G5:1 | D5:0.5 G5:0.5 B5:0.5 G5:0.5 D5:2 |
-:32 | -:16 | -:32 |
E5:0.5 A5:0.5 E5:0.5 C5:0.5 E5:1 C5:1 | F5:0.5 A5:0.5 F5:0.5 C5:0.5 F5:1 A5:1 |
E5:0.5 G5:0.5 E5:0.5 C5:0.5 E5:1 G5:1 | D5:0.5 G5:0.5 B5:0.5 D6:0.5 B5:2 |
-:16 | -:32 |
C5:0.5 F5:0.5 A5:0.5 F5:0.5 C6:1 A5:1 | D5:0.5 G5:0.5 B5:0.5 G5:0.5 D6:1 B5:1 |
E5:0.5 A5:0.5 C6:0.5 A5:0.5 E6:2 | A5!:3 -:1 |

@keys epiano vol=0.38 rev=0.3 pan=-0.2
$cAm | $cF | $cC | $cG |
$cAm | $cF | $cC | $cG | $cAm | $cF | $cG | $cG |
$cDm | $cEm | $cF | $cG |
$cF | $cG | $cEm | $cAm | $cF | $cG | $cC | $cC |
$cAm | $cF | $cC | $cG |
$cDm | $cEm | $cF | $cG |
$cF | $cG | $cEm | $cAm | $cF | $cG | $cC | $cC |
$cF | $cG | $cAm | A3+C4+E4:4 |

@pad pad vol=0.24 rev=0.5 pan=0.2
-:16 | -:32 |
D4+F4+A4:4 | E4+G4+B4:4 | F4+A4+C5:4 | G4+B4+D5:4 |
F4+A4+C5:4 | G4+B4+D5:4 | E4+G4+B4:4 | E4+A4+C5:4 | F4+A4+C5:4 | G4+B4+D5:4 | E4+G4+C5:8 |
-:16 |
D4+F4+A4:4 | E4+G4+B4:4 | F4+A4+C5:4 | G4+B4+D5:4 |
F4+A4+C5:4 | G4+B4+D5:4 | E4+G4+B4:4 | E4+A4+C5:4 | F4+A4+C5:4 | G4+B4+D5:4 | E4+G4+C5:8 |
F4+A4+C5:4 | G4+B4+D5:4 | E4+A4+C5:8 |

@arp pluck len=0.5 vol=0.3 rev=0.3 dly=0.2 pan=0.3
-:16 | -:32 | -:16 |
$aF | $aG | $aEm | $aAm | $aF | $aG | $aC | $aC |
-:16 | -:16 |
$aF | $aG | $aEm | $aAm | $aF | $aG | $aC | $aC |
$aF | $aG | $aAm | A4:4 |

@bass bass len=0.5 vol=0.52
$bAm | $bF | $bC | $bG |
$bAm | $bF | $bC | $bG | $bAm | $bF | $bG | $bG |
$bDm | $bEm | $bF | $bG |
$bF | $bG | $bEm | $bAm | $bF | $bG | $bC | $bC |
$bAm | $bF | $bC | $bG |
$bDm | $bEm | $bF | $bG |
$bF | $bG | $bEm | $bAm | $bF | $bG | $bC | $bC |
$bF | $bG | $bAm | A1:4 |

@drums drums vol=0.55
[$dI |]*3 $dF |
[$d1 |]*7 $dF |
$dB1 | $dB1 | $dB3 | $dB4 |
$dCy | [$dC |]*6 $dF |
$dCy | [$d1 |]*2 $dF |
$dB1 | $dB1 | $dB3 | $dB4 |
$dCy | [$dC |]*6 $dF |
$dCy | $dC | $dC | k+y:4 |
`
});
