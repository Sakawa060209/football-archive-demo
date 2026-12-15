# 美术制作说明

使用内置 ImageGen 制作静态素材。以下按用途整理提示词及输出路径。人物图集按四列三行切分，每个独立文件保留透明背景，页面使用像素采样。所有立绘均为风格化插画。

## 夜间球场

`assets/backgrounds/night.webp`

Use case: illustration-story. Asset type: edge-to-edge widescreen 3:1 panoramic background for a premium pixel-art football card collecting game, no UI. A spectacular empty green soccer pitch viewed from grass level on the halfway line, looking directly at a towering grandstand full of tiny blue crowd lights. Epic night in a European bowl-shaped football stadium with athletic art direction, sweeping illuminated tiered stands at both edges curving low and away at center, roof trusses, two bright clusters of icy white floodlight banks at upper left and right casting diagonal blue light shafts through midnight haze onto an emerald striped pitch. Centered and symmetrical perspective, thin white midfield center stripe leading to horizon, arc of the center circle, grass occupies bottom 26% of image, stands in middle third, inky starry sky with cobalt and indigo pixel clouds above. Refined, hand-pixelled 32-bit Japanese arcade game art, deliberate visible square pixel clusters, crisp hard edges, detailed sparkling dots of lights, saturated sapphire blue and turquoise, dark navy shadows, high contrast, luminous highlights, inviting and magical. Keep an even dark expanse in the upper center for overlaid game elements. No characters, no type, no text, no numbers, no logos, no watermarks, no football, no cards, no scoreboard, no border. Ultra wide landscape.

## 定制人物

`assets/players/0001.png` 至 `0024.png`。每组按下列通用提示词与对应球员顺序生成。

Use case: illustration-story. Generate a STATIC PRINT ART sheet of 12 separate full-body cute footballer miniature pixel-art illustrations for trading cards. WIDE LANDSCAPE 4:3. STRICT GRID of FOUR COLUMNS and THREE ROWS of equal sized square tiles, invisible grid lines. One character centered within each cell, filling 80 percent of tile height. Transparent background. No overlap, no objects across edges, separate, equal margins. EXACT identities and order:

### 第一组

ROW 1 from left: Lionel Messi dark brown swept hair and brown beard in Argentina sky blue white vertical stripe number 10 kit black shorts gold captain armband dribbling, Cristiano Ronaldo Portugal red 7 jersey green shorts dark short quiff striking, young Pelé Brazil yellow 10 blue shorts short black hair, Diego Maradona Argentina stripes 10 big curly black hair.

ROW 2 from left: Zinedine Zidane France dark blue 10 white shorts bald head, Brazilian Ronaldo Nazário Brazil yellow 9 with 2002 tiny front triangle haircut shaved sides, Johan Cruyff Netherlands orange 14 long brown 1970s hair, Ronaldinho Brazil yellow 10 long black curly ponytail and black headband smiling.

ROW 3 from left: David Beckham England white 7 with spiky blonde fauxhawk, Kylian Mbappé France navy blue 10 dark brown skin short cropped hair, Neymar Jr Brazil yellow 10 tan skin blonde spiky curls dark beard, Erling Haaland Norway red 9 pale skin and long blonde bun.

### 第二组

ROW 1 from left: Son Heung-min South Korea coral red 7 straight parted black hair, Luka Modrić Croatia red-white checkers 10 long light brown hair and headband, Mohamed Salah Egypt red 10 curly black hair and black beard, Lev Yashin legendary goalkeeper black shirt white gloves and flat black cap.

ROW 2 from left: Gianluigi Buffon Italy green goalkeeper jersey 1 dark wavy hair and white gloves, Paolo Maldini Italy blue 3 flowing long black parted hair, Franz Beckenbauer West Germany white 5 black shorts brown swept back hair, Roberto Carlos Brazil yellow 6 blue shorts bald tan skin.

ROW 3 from left: Andrés Iniesta Spain red 6 bald head, Thierry Henry France blue 12 shaved head brown skin, Zlatan Ibrahimović Sweden yellow 10 black man bun moustache goatee, George Weah Liberia red shirt 9 deep brown skin and shaved head.

### 两组共用的画风

Same style and scale throughout. Each is a single highly detailed collectible Japanese 32-bit pixel art chibi footballer with big head, three heads high, three-quarter view facing slightly right, athletic running or kicking pose, little pixel black vertical eyes with white shines, strong eyebrows, serious determined expression, iconic hair silhouette. Hand-crafted discrete square pixels, thick stepped dark ink outline, beautiful clusters of cel shaded pixels, high contrast glossy rim light, detailed shaded face hair, jersey folds, socks, cleats. Each has one classic small black and white soccer ball by their feet. No shadows on ground. No panels, NO LABELS or names or captions, no logos, no card frames, no background. These are 12 separate static subjects, one of each.

## 通用人物

`assets/players/base/` 存放 12 种基础造型。`tools/kits.cjs` 输出 `assets/players/0025.png` 至 `0120.png`。

Use case: illustration-story. A static pixel art collection of 12 DIFFERENT anonymous male soccer player sprites in the SAME base kit for the modular character editor of a football game, STRICT GRID, 4 columns by 3 rows, wide landscape image exact aspect 4:3, transparent background. Each character centered in a square tile with clear empty margins and no shadows, never touching other tiles. Full body and ball completely visible. Cute collectible Japanese 32-bit RPG pixel art with clearly visible square pixels and hard stair step edges. Big head, 3 heads tall, compact athletic body. Three quarter view facing right, little black vertical eyes, strong eyebrows, expressive hair, thick black outline. Hard-edged cel shading, deep shadow, crisp highlights. ALL wear solid bright RED jerseys, BLUE shorts and red socks, dark boots. NO logos, NO numbers, NO lettering, NO text or background objects.

Top row: four different figures dribbling a standard black and white ball. 1 fair skin black cropped spiky hair, 2 dark brown skin short afro, 3 olive skin curly dark hair and short beard, 4 fair skin medium blonde hair.

Middle row: four different soccer players kicking a ball. 1 East Asian black center part hair, 2 dark brown skin short braids, 3 light brown skin short dark hair, 4 pale skin short brown hair and beard.

Bottom row: 1 Fair skin brown hair standing on field hands on hips foot on ball, 2 Dark brown skin shaved head standing with foot on ball, 3 tan skin dark hair celebrating with both arms raised, 4 light skin blonde hair goalkeeper holding soccer ball in white gloves.

## 卡框

### assets/cards/hof.webp

Use case: stylized-concept. Asset type: static collectible card blank template. Create just one beautifully ornate tall football trading card with an empty background and no player, absolutely NO TEXT whatsoever. Isolated, silhouette fully visible on TRANSPARENT background. Straight-on perfectly vertical and symmetrical. Proportions 3:4 width to height, fill canvas, small transparent margins. Luxurious detailed 32-bit RPG pixel art, hard-edged crisp visible square pixels, gold sparkle accents, deep shadows and bright bevel highlights. Shape like an elegant fantasy shield, bright polished gold frame with layered thin stepped pixel trim, slightly arched almost flat top and pointed shallow shield tip bottom. An elaborate bejeweled gold king crown right in the center of the top border with purple gems. Card interior (NOT transparent) has subtle deep space indigo and violet starry sky with radiant swirling blue and lavender nebula, subtle diagonal streaks of light over a distant pixel soccer stadium panorama and just a thin sliver of emerald grass field at the bottom of the central art area. Top left fairly dark, leave the entire center empty for later football player overlay. Bottom quarter of the card is a wide solid dark royal purple nameplate from edge to edge trimmed in thin gold, with symmetric gilded laurel branches on the LEFT AND RIGHT EDGES only. Leave nameplate totally blank. Place exactly five small sparkling golden stars in a row immediately below the empty name area near the bottom tip. NO extra boxes, NO lettering, NO words, no typography, no logo, no flags, no ball, no people. No outer glow outside the card.

### assets/cards/ssr.webp

Use case: stylized-concept. Static collectible card blank template. Create just one beautifully ornate tall football trading card with an empty background and no player, absolutely NO TEXT whatsoever. Isolated, silhouette fully visible on TRANSPARENT background. Straight-on perfectly vertical and symmetrical. Proportions 3:4 width to height, fill canvas, small transparent margins. Luxurious detailed 32-bit RPG pixel art, hard-edged crisp visible square pixels, gold sparkle accents, deep shadows and bright bevel highlights. Shape like an elegant fantasy shield, bright polished gold frame with thin stepped pixel trim, slightly arched almost flat top and pointed shallow shield tip bottom. A golden five-point star in an elegant tiny winged gold crest at top center of the frame. Card interior (NOT transparent) dramatic golden orange starry sky with radiant diagonal streaks of light over a distant pixel soccer stadium panorama with thin sliver of emerald grass at 68% from top. Top left dark. Leave the entire center empty for later football player overlay. Bottom quarter of the card is a wide solid dark burgundy nameplate from edge to edge trimmed in gold, with symmetric gilded laurel branches on the LEFT AND RIGHT EDGES only. Leave nameplate totally blank. Place exactly four small sparkling golden stars in a row immediately below the empty name area near the bottom tip. NO extra boxes, NO lettering, NO words, no typography, no logo, no flags, no ball, no people. No outer glow outside the card.

### assets/cards/rare.webp

Use case: stylized-concept. Static collectible card blank template. Create just one beautiful football trading card, no player, absolutely NO TEXT. Isolated, silhouette fully visible on TRANSPARENT background. Straight-on perfectly vertical and symmetrical. Proportions 3:4 width to height, fill canvas, small transparent margins. Detailed 32-bit RPG pixel art, hard-edged crisp visible square pixels, sparkling accents, deep shadows and bright bevel highlights. Shape like an elegant fantasy shield, polished light electric BLUE metallic beveled frame with layered thin stepped pixel trim, slightly arched almost flat top and pointed shallow shield tip bottom. A faceted sapphire right in the center of the top border. Card interior (NOT transparent) has deep blue starry sky with bright electric blue diagonal streaks of light over a distant pixel soccer stadium panorama and a thin sliver of pitch at 68% from top. Top left fairly dark, leave entire center empty for later football player overlay. Bottom quarter of the card is a wide solid dark navy blue nameplate from edge to edge trimmed in thin light blue, with subtle symmetrical pixel flourishes on the LEFT AND RIGHT EDGES only. Leave nameplate totally blank. No lettering, no words, no typography, no logo, no flags, no ball, no people. No outer glow outside the card.

## 图标

`assets/icons/`，按顺序为 emblem、single、multi、trophy、cards、globe、book、duplicate、world、ball、cup、spark。

Use case: stylized-concept. STATIC sheet of 12 gorgeous richly shaded RPG pixel art inventory objects for a football game. WIDE LANDSCAPE 4:3. STRICT GRID of FOUR COLUMNS and THREE ROWS of equal sized square tiles, invisible grid lines, generous space between objects. One icon centered in each cell, filling 73 percent of tile height. Transparent background. No overlap, equal margins. Exact order:

ROW 1 left to right: Black and white soccer ball with beautiful golden wings and a gold crown logo emblem, a slightly tilted unopened blue metallic foil football trading card pack with a small golden soccer ball symbol, stack of three golden foil football trading card booster packs, large gleaming golden trophy with two handles.

ROW 2 left to right: Small stack of blue football player trading cards showing a player silhouette, 3D emerald green and blue Earth globe, open purple collectors book with gold star on cover, two overlapping silver-blue cards with tiny repeat arrows.

ROW 3 left to right: World cup trophy gold and green base, golden ball trophy, silver european cup trophy with big handles, shiny yellow four point sparkle.

Everything is detailed, readable 32-bit RPG game pixel art with visible deliberate square pixels, bright highlights, rich saturated colour, deep navy outlines, beautifully lit and crafted. No text, NO names, labels or captions, no panels or UI or background.
