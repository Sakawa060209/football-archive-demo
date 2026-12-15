# V0.2 静态像素人物

使用内置 ImageGen 生成十张 4 × 4 的透明头像图集。下列每组按从左至右、从上至下的顺序切分，保留透明背景。单个头像为 `assets/players/heads/1.png` 至 `160.png`，含备用造型。`cards.json` 中的 `art.head` 选择头像，`art.pose` 选择带球、控球、射门、冲刺或守门姿态。

`tools/build-portraits.cjs` 绘制球衣、短裤、球袜、鞋、手套、队长袖标、皮球和数字。合成结果位于 `assets/players/teams/<卡片 ID>.png`。同一球员的不同球队卡可以共享头像。每张卡面代表该队的一段典型形象。卡片身份由球员和球队决定，造型参考年份只用于队徽和形象资料。

## 图集生成提示

### 第 1 组 · 1–16

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Young 2004 Lionel Messi long floppy layered shaggy dark brown hair covering ears with thin black headband clean shaven, Lionel Messi in 2011 youthful short shaggy straight brown fringe no beard, mature Messi circa 2021 neat brown hair with full brown beard, Messi 2022 short brown hair with high fade and well groomed thick beard.
2: Cristiano Ronaldo 2002 teen with messy dark curly wet hair and blond streaks, Cristiano Ronaldo 2008 dark spiky gelled fauxhawk, Cristiano Ronaldo 2014 with raked dark side-part and shaved lines, mature Cristiano Ronaldo 2021 tight dark crew cut.
3: young Pelé 1958 close cut afro, older Pelé 1975, 1981 Maradona thick wavy black hair, Diego Maradona 1986 massive curly black hair.
4: Young Zinedine Zidane circa 1996 receding short brown fringe, bald Zidane circa 2006 beard stubble, young Brazilian Ronaldo Nazário 1997 buzz cut and big smile, Brazil Ronaldo Nazário 2002 shaved head with tiny triangle fringe at front.
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 2 组 · 17–32

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Young Johan Cruyff 1968 side parted brown hair, prime Johan Cruyff long flowing light brown hair, young Ronaldinho 2000 tight black curls tied at back, Ronaldinho black headband and black curly ponytail big grin.
2: David Beckham circa 1998 golden blond parted curtains, Beckham circa 2003 long blond hair thin headband, David Beckham 2010 short buzz cut with stubble, David Beckham mature swept blond quiff and beard.
3: young Kylian Mbappé circa 2016 short hair, adult Kylian Mbappé 2024 tight fade, Neymar circa 2011 dark hair tall blonde mohawk, Neymar 2022 short bleached blonde spiky curls and beard.
4: young Erling Haaland short blonde hair, Haaland mature long blonde hair tied bun, Son Heung-min young short straight black hair with bangs, Son Heung-min adult parted thick black hair.
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 3 组 · 33–48

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: young Luka Modric dark blond shaggy fringe, Luka Modric 2018 long light brown hair with black headband, young Egyptian Mohamed Salah short black curls clean shaven, adult Mohamed Salah very curly black afro and black beard.
2: Lev Yashin Soviet 50s hairstyle black hair, Lev Yashin classic flat black cap, young Gianluigi Buffon long black wavy hair, mature Gianluigi Buffon short dark hair stubble.
3: Paolo Maldini young long flowing parted black hair mullet, Paolo Maldini 2007 dark swept hair, young Franz Beckenbauer wavy brown hair, older Beckenbauer receding brown hair.
4: Roberto Carlos tan skin close shaved black hair, Roberto Carlos bald brown skin, young Andrés Iniesta cropped brown thinning hair, Andres Iniesta pale bald.
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 4 组 · 49–64

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: young Thierry Henry short black fade brown skin, adult Thierry Henry shaved head brown skin, young Zlatan Ibrahimovic long dark hair with headband no beard, Zlatan man bun mustache goatee.
2: young George Weah dark skin short black hair, George Weah adult dark skin very short buzz cut, Xavi Hernández spiky dark short hair, Iker Casillas dark brown short hair and stubble.
3: Sergio Ramos beard with hair tied back, Fernando Torres blonde hair, Andrea Pirlo beard and long hair, Alessandro Del Piero cropped black hair.
4: Francesco Totti brown hair, Manuel Neuer short blonde hair, Philipp Lahm brown side part, Miroslav Klose brown short hair.
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 5 组 · 65–80

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Gerd Müller thick 1970s hair and sideburns, Wayne Rooney brown buzz cut beard, Bobby Charlton side part comb over, Steven Gerrard brown hair.
2: Harry Kane blond brown hair beard, Kevin de Bruyne short ginger blond hair, Eden Hazard dark beard short dark hair, Virgil van Dijk tanned brown skin dark bun.
3: Arjen Robben bald, Robert Lewandowski short spiky dark hair, Gareth Bale top knot and beard, Peter Schmeichel short blond hair.
4: Andriy Shevchenko brown hair, Luis Figo short dark hair, Michel Platini curly dark hair, Kaka Brazilian black messy hair.
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 6 组 · 81–96

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Cafu Brazil brown skin short black hair, Romário Brazil short black curls, Rivaldo Brazil short dark hair, Garrincha Brazil 1960s short black hair.
2: Alisson Becker beard, Vinicius Junior short black high top fade dark skin, Ángel Di Maria large ears short black hair, Gabriel Batistuta blond long hair
3: Javier Zanetti neat black hair, Juan Roman Riquelme, Luis Suarez short dark hair teeth, Diego Forlán golden wavy hair
4: Edinson Cavani long dark hair, Carlos Valderrama huge golden afro moustache, James Rodriguez, Ivan Zamorano
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 7 组 · 97–112

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Jose Luis Chilavert, Park Ji-sung, Cha Bum-kun, Kim Min-jae
2: Hidetoshi Nakata, Keisuke Honda blonde Japanese, Shinji Kagawa, Kaoru Mitoma
3: Takefusa Kubo, Yuto Nagatomo, Sun Jihai, Wu Lei
4: Fan Zhiyi, Zheng Zhi, Ali Daei moustache, Mehdi Taremi
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 8 组 · 113–128

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Sami Al-Jaber, Salem Al-Dawsari, Sunil Chhetri, Chanathip Songkrasin
2: Didier Drogba long tied back hair dark skin, Yaya Toure, Samuel Eto’o, Roger Milla
3: Sadio Mane, Kalidou Koulibaly, Jay Jay Okocha, Nwankwo Kanu braided hair
4: Michael Essien, Asamoah Gyan, Achraf Hakimi, Riyad Mahrez
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 9 组 · 129–144

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Bruce Grobbelaar moustache, Landon Donovan, Clint Dempsey, Tim Howard bald dark tan skin beard
2: Christian Pulisic, Alphonso Davies dark brown skin, Jonathan David black skin, Hugo Sanchez curly hair
3: Rafael Marquez, Guillermo Ochoa long curly hair headband, Javier Hernandez Chicharito, Keylor Navas
4: Dwight Yorke dark skin, Tim Cahill, Mark Schwarzer, Harry Kewell
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.

### 第 10 组 · 145–160

Create an isolated SQUARE transparent static print sheet of exactly 16 separate detailed CHIBI SOCCER PLAYER HEADS only, for a pixel art trading card collection. A strict perfectly regular invisible 4 by 4 grid, 4 heads per row in FOUR rows. Each single head is completely inside and centered in its own square with a transparent safety margin all around. No neck, no shoulders, no chest, NO CLOTHING, NO TEXT, no frames, no background. All heads facing slightly to the RIGHT in consistent THREE QUARTER VIEW, chin visible at bottom. Authentic 32-bit Japanese RPG pixel art style, chunky visible square pixels at a logical resolution of 48x48 each head, clean thick black pixel contours, determined fierce large black vertical rectangular eyes with white glints, crisp eyebrows, compact chin, tiny mouth, rich skin shading, rim-lit layered hair, iconic facial characteristics, gentle light from top right. Bright even lighting. All different players or different ages. In exact order within each row LEFT TO RIGHT:
1: Mark Viduka, Lucas Neill, Chris Wood New Zealand, Ryan Nelsen
2: Wynton Rufer, Ferenc Puskas, young Neymar dark hair mohawk, young Lionel Messi brown shoulder length messy hair clean shaven
3: young Cristiano Ronaldo long short curls with blond streaks, Cristiano Ronaldo Madrid 2017 dark quiff, Brazilian Ronaldo shaved head no hair, young Iniesta black hair
4: young Son Heung min, mature Pele, Diego Maradona black curly hair older, Cristiano Ronaldo beard stubble 2024 sharp haircut
The head is the only visible body part. 16 separate non-touching heads evenly spaced, identical size. NO grid lines. Transparent.
