# Mia Grows Up: series hoạt hình Mia từ lúc chào đời đến khi nói thành thạo

Series 10 tập theo chân Mia lớn lên. Mỗi tập là một giai đoạn tập nói thật của trẻ: khóc và ê a, bập bẹ, từ đầu tiên, từ đơn, cụm hai từ, câu ngắn, câu hỏi, trò chuyện với bạn, kể chuyện, rồi nói thành thạo. Bé xem sẽ học tiếng Anh cùng Mia, từ những từ dễ nhất đến câu dài.

- **Tên playlist:** Mia Grows Up · Learn English with Baby Says
- **Tên từng tập:** `Mia Grows Up · Ep 3: Mia's First Word`
- **Độ dài:** tập 1–9 khoảng 1–2 phút (tập đầu ít lời vì Mia còn bé, càng về sau càng nhiều lời). Tập 10 là phim **Mia's Busy Day** đã làm xong (8:43), Mia 5 tuổi nói thành thạo.
- **Kịch bản:** `scripts/cartoon/mia-01-hello-baby.cartoon.txt` … `mia-09-birthday-story.cartoon.txt`, cùng cách viết với `mia-busy-day.cartoon.txt`.

---

## 1. Lộ trình tập nói của Mia

| Tập | File kịch bản | Tên tập | Tuổi Mia (dáng trong studio) | Giai đoạn nói | Mia nói được | Từ khoá cho bé học |
|---|---|---|---|---|---|---|
| 1 | `mia-01-hello-baby` | Hello, Baby Mia! | Sơ sinh (`baby`) | Khóc, ê a | "Waaah!", "Ooh", "Aah" | hello, baby, Mommy, Daddy, milk, sleep, moon, love |
| 2 | `mia-02-peekaboo` | Peekaboo! | 6 tháng (`baby`) | Bập bẹ | "Ba-ba-ba", "Ga-ga", "Ma-ma-ma" | peekaboo, ball, red, roll, duck, splash, bath |
| 3 | `mia-03-first-word` | Mia's First Word | 1 tuổi (`baby`) | Từ đầu tiên | "Ma-ma!", "Da-da!", "Jo-Jo!" | birthday, one, cake, candle, balloon, Mama, Dada |
| 4 | `mia-04-more-please` | More, Please! | 15 tháng (`toddler`) | Từ đơn có nghĩa | "More!", "Up!", "No!", "Uh-oh!", "Bye-bye!" | more, please, all done, up, ball, dog, bye-bye |
| 5 | `mia-05-bye-bye-john` | Big Tree, Red Bird | 20 tháng (`toddler`) | Cụm hai từ | "Big tree!", "Red bird!", "More swing!", "John, come!" | big, tree, bird, duck, swim, swing, tired |
| 6 | `mia-06-i-want-apple` | I Want an Apple! | 2 tuổi rưỡi (`toddler`) | Câu ngắn | "I want an apple!", "I like bananas!", "I help!" | apple, banana, orange, red, yellow, green, wash, cut |
| 7 | `mia-07-whats-that` | What's That, Grandma? | 3 tuổi (`kid`) | Hỏi "gì, tại sao, bao nhiêu" | "What's that?", "Why…?", "How many…?" | cow, pig, chick, egg, nest, farm, count 1–5 |
| 8 | `mia-08-first-day-school` | Mia's First Day at School | 3 tuổi rưỡi (`kid`) | Giới thiệu bản thân, nói cảm xúc, nói với bạn | "My name is Mia. I am three.", "Let's share!" | name, school, teacher, friend, share, scared, miss |
| 9 | `mia-09-birthday-story` | When I Was a Baby | 4 tuổi (`kid`) | Kể chuyện, nói về quá khứ | "When I was a baby…", "Once upon a time…" | four, present, teddy bear, photo, story, was/were |
| 10 | `mia-busy-day` | Mia's Busy Day | 5 tuổi (`kid`) | Nói thành thạo cả ngày | 123 câu thoại cả nhà | daily routine (đã có) |

Tập 9 là tập "nhìn lại". Mia xem album ảnh và kể lại các tập trước (ba-ba, Mama, more, up, why). Bé xem được ôn lại cả series.

---

## 2. Nhân vật

**Không cần tạo ảnh nhân vật.** Studio tự vẽ nhân vật từ cài đặt trong `build-cartoon-video.mjs` (`LOOKS`). Nhờ vậy nhân vật giống hệt nhau ở mọi tập, và cử động, nói, nhép môi được. Tuổi của Mia đổi theo tập bằng dòng `@age Mia newborn | baby | toddler | kid` trong kịch bản (`newborn`: em bé sơ sinh quấn khăn, dùng ở tập 1).

| Nhân vật | Vai | Xuất hiện | Dáng cố định (studio) | Giọng đọc |
|---|---|---|---|---|
| **Mia** | Nhân vật chính | Mọi tập | Nơ hồng, áo hồng, quần xanh. Khi `newborn`: quấn khăn sơ sinh trắng sọc hồng xanh, không thấy tay chân. Khi `baby`: tóc một nhúm, người mũm mĩm. Khi `toddler`/`kid`: tóc hai bím | en-US-AnaNeural (giọng bé gái) |
| **Mom** | Mẹ | Mọi tập | Tóc dài nâu, cài hoa, áo tím | en-US-JennyNeural |
| **Dad** | Bố | Mọi tập | Tóc ngắn, đeo kính, áo xanh da trời | en-US-GuyNeural |
| **John** | Cún con của nhà | Mọi tập | Cún kem đốm nâu, vòng cổ xanh, thẻ vàng. Không nói | — |
| **Grandma** | Bà, sống ở quê có trang trại | Tập 3, 7, 9 | Tóc bạc búi, kính, áo cam | en-GB-SoniaNeural |
| **Emma** | Bạn thân của Mia ở trường | Tập 8, 9 | Tóc ngắn vàng nâu, áo vàng | en-GB-MaisieNeural (giọng bé gái Anh, khác Mia) |
| **Teacher** | Cô giáo mẫu giáo | Tập 8 | Tóc dài, áo xanh lá | en-US-AriaNeural |

Muốn thêm nhân vật: thêm vào `LOOKS` trong `build-cartoon-video.mjs`. Nếu giọng trùng với nhân vật khác thì thêm vào `VOICE_OF_NAME` trong `synth-cartoon-voices.py`.

---

## 3. Đồ vật xuyên suốt series

Những đồ vật này xuất hiện ở nhiều tập. Khi một prompt có nhắc tới đồ vật nào, **dán nguyên câu mô tả tiếng Anh** của nó vào prompt, để mọi ảnh vẽ cùng một món.

| Đồ vật | Ở tập | Câu mô tả cố định (dán vào prompt) |
|---|---|---|
| Ổ của John | 1–10 | a round **blue dog bed with a white paw print** on the front and a cream cushion |
| Đèn ngủ mặt trăng | 1, 2, 3, 9, 10 | a glowing **yellow crescent-moon night lamp** on a small wooden nightstand |
| Bóng đỏ | 2, 4, 10 | a shiny **red ball** with one white highlight |
| Vịt cao su | 2, 10 | a **yellow rubber duck** with an orange beak |
| Gấu bông | 9, 10 | a **light-brown teddy bear with a pink ribbon** around its neck |
| Khối gỗ | 4, 10 | colorful **wooden toy blocks** (red, blue, yellow, green) with letters |
| Bộ ảnh trên tường | 1–10 | a small **family photo frame** on the wall (only shapes, no faces) |
| Cửa sổ nhà Mia | mọi cảnh trong nhà | a big **white-framed window with pink curtains** |

---

## 4. Ảnh đặt ở đâu: một chỗ chung, mỗi tập một chỗ riêng

```
scripts/cartoon/art/
├── shared/                 ← ảnh dùng lại ở nhiều tập (nhà của Mia, công viên, trường, tiệc sinh nhật…)
│   ├── bg/                 ← ảnh nền
│   └── fg/                 ← lớp cận cảnh (bàn ăn che người ngồi sau), tạo bằng make-foreground-layer.py
├── mia-01-hello-baby/bg/   ← ảnh chỉ tập 1 dùng (phòng bệnh viện)
├── mia-02-peekaboo/bg/
├── mia-06-i-want-apple/bg/
└── mia-07-whats-that/bg/
```

Trong kịch bản chỉ cần ghi `@bg <tên>`. Khi dựng, script tìm ảnh trong thư mục của tập trước, không có thì tìm trong `shared/`. 15 ảnh nền của **Mia's Busy Day** đã được chuyển vào `shared/bg/`, vì cả series đều dùng lại nhà của Mia và công viên.

Ảnh nào sau này dùng cho từ hai tập trở lên thì chuyển vào `shared/bg/`, không cần sửa kịch bản.

---

## 5. Câu style chung (dán vào đầu mọi prompt ảnh nền)

> Cute kawaii 2D cartoon background for a preschool animation, soft pastel colors, clean rounded vector shapes with soft warm-brown outlines, gentle flat shading with light gradients, bright and cozy, straight-on eye-level view like a theatre stage, 16:9. No people, no characters, no babies, no animals, no text, no letters, no logos, no watermark. Keep the lower middle of the picture as open, empty floor where characters will stand; put furniture and details at the sides and in the back.

Rồi dán tiếp câu giữ nét (công cụ tạo ảnh hay tự vẽ thành kiểu 3D bóng bẩy, khác hẳn nhân vật phẳng của studio):

> Match the drawing style of the reference image exactly: hand-drawn 2D storybook illustration with visible warm-brown outlines around every object, flat color fills, simple soft shading. NOT 3D, NOT a render, no realistic lighting, no glossy reflections, no depth of field.

Mẹo để các ảnh đồng bộ:
- Gắn `shared/bg/bg-bedroom-morning.png` làm **ảnh tham chiếu style** khi tạo mọi ảnh mới. Cả series cùng một nét vẽ với Mia's Busy Day.
- Các phòng trong nhà Mia (phòng em bé, phòng khách, bếp) có cùng sàn gỗ sáng màu và cùng kiểu cửa sổ với các ảnh đã có.
- Kích thước 16:9, tối thiểu 1672×941 (bằng các ảnh đã có), lưu PNG.

---

## 6. ✅ Danh sách ảnh cần tạo (tick khi xong)

### 🎬 Làm trước cho tập 1 "Hello, Baby Mia!": 3 ảnh nền bắt buộc, 2 ảnh đồ vật nên có

Cả 3 ảnh đã có và đã dùng trong video tập 1.

| # | Ảnh | Lưu vào | Cảnh trong tập 1 | Prompt |
|---|---|---|---|---|
| 1 | ✅ bg-hospital-room.png (đã tạo lại đúng nét) | `scripts/cartoon/art/mia-01-hello-baby/bg/` | Cảnh 1: Mia chào đời, mẹ bế | Ngay dưới bảng này |
| 2 | ✅ bg-nursery-day.png | `scripts/cartoon/art/shared/bg/` | Cảnh 2–3: về nhà, gặp John, bú bình | — (đã có) |
| 3 | ✅ bg-nursery-night.png | `scripts/cartoon/art/shared/bg/` | Cảnh 4: chúc ngủ ngon | — (đã có) |

Nên có (cho thumbnail, thẻ cuối phim, bài đăng; video không cần):

| # | Ảnh | Lưu vào | Prompt |
|---|---|---|---|
| 4 | 🟡 <mark>prop-baby-bottle.png</mark> | `scripts/cartoon/art/shared/props/` | Mục 7, "Đồ vật của tập 1" |
| 5 | 🟡 <mark>prop-welcome-balloons.png</mark> | `scripts/cartoon/art/mia-01-hello-baby/props/` | Mục 7, "Đồ vật của tập 1" |

**Ảnh nền luôn là căn phòng trống.** Mia, bố mẹ, John và em bé do studio vẽ đè lên ảnh nền. Nếu ảnh tạo ra lỡ có người, em bé hay con vật (kể cả nằm trong nôi, trên giường), hãy tạo lại. Không vẽ Mia bằng công cụ tạo ảnh: thumbnail lấy khung hình từ video nên Mia luôn giống nhân vật trong phim.

Không cần làm cho tập 1: bình sữa và khăn quấn trong video (studio tự vẽ), ổ của John (đã có trong ảnh `bg-nursery-day`), các ảnh nền `bg-bedroom-*`, `bg-kitchen-*` (tập 1 không dùng).

**🖼️ Dùng chung — đã có, 17 ảnh** (trong `scripts/cartoon/art/shared/bg/`)

- [x] bg-bedroom-morning · bg-bedroom-morning-made · bg-bedroom-wardrobe · bg-bedroom-messy · bg-bedroom-tidy · bg-bedroom-night
- [x] bg-bathroom-sink · bg-bathroom-bath
- [x] bg-kitchen-breakfast · bg-kitchen-cooking · bg-kitchen-dinner
- [x] bg-living-morning · bg-living-evening
- [x] bg-park-pond · bg-park-swing
- [x] bg-nursery-day · bg-nursery-night

**🖼️ Dùng chung — cần tạo, 5 ảnh**, lưu vào `scripts/cartoon/art/shared/bg/`

- [ ] <mark>bg-living-playmat.png</mark> (tập 2, 4)
- [ ] <mark>bg-kitchen-highchair.png</mark> (tập 3, 4)
- [ ] <mark>bg-living-party.png</mark> (tập 3, 9)
- [ ] <mark>bg-preschool-classroom.png</mark> (tập 8, các tập sau ở trường)
- [ ] <mark>bg-preschool-playground.png</mark> (tập 8, các tập sau ở trường)

**🖼️ Riêng từng tập — cần tạo, 5 ảnh**

- [x] bg-hospital-room.png → `art/mia-01-hello-baby/bg/`
- [ ] <mark>bg-bathroom-babybath.png</mark> → `art/mia-02-peekaboo/bg/`
- [ ] <mark>bg-market-fruit.png</mark> → `art/mia-06-i-want-apple/bg/`
- [ ] <mark>bg-farm-yard.png</mark> → `art/mia-07-whats-that/bg/`
- [ ] <mark>bg-farm-henhouse.png</mark> → `art/mia-07-whats-that/bg/`

Tổng cộng chỉ cần tạo **12 ảnh mới**. 9 tập mới dùng lại 15 ảnh đã có ở các cảnh nhà Mia và công viên.

---

## 7. Prompt từng ảnh mới (ghép sau câu style chung)

Một số ảnh có ghi vị trí đồ vật theo phần trăm khung hình (ví dụ cũi ở 1/3 bên phải). Kịch bản đã đặt Mia nằm, ngồi đúng chỗ đó. Ảnh vẽ đúng bố cục thì khi dựng chỉ cần chỉnh rất ít.

### Dùng chung

| Tên file | Prompt | Dùng ở |
|---|---|---|
| 🖼️ <mark>**bg-living-playmat**</mark> | The family living room in the morning (same blue sofa, same wooden floor and window as the rest of the house). **A big soft round play mat with colorful puzzle tiles in the middle of the floor**, a **red ball**, **wooden toy blocks** and a stacking-ring toy on the mat. The sofa at the back, a low toy basket on the right, an empty round blue dog bed on the right side. **The room is completely empty: no people, no babies, no animals, nobody in the bed or crib.** | 2, 4 |
| 🖼️ <mark>**bg-kitchen-highchair**</mark> | The same sunny family kitchen as the breakfast scene (stove, window, fridge with drawings). **An empty white high chair in the exact center of the picture, seat at about 55% of the picture height, with a small tray in front holding a peeled banana and a sippy cup.** The dining table pushed to the left side. **The room is completely empty: no people, no babies, no animals, nobody in the bed or crib.** | 3, 4 |
| 🖼️ <mark>**bg-living-party**</mark> | The family living room decorated for a child's birthday party: **red, blue and yellow balloons**, colorful paper bunting across the wall, a "happy" garland made only of shapes (no letters), confetti. **A small low round table on the front RIGHT (from about 65% to 92% of the width) with a pink birthday cake and wrapped presents.** Open floor in the middle and on the left. **The room is completely empty: no people, no babies, no animals, nobody in the bed or crib.** | 3, 9 |
| 🖼️ <mark>**bg-preschool-classroom**</mark> | A bright, friendly preschool classroom: small colorful tables and chairs at the sides, a big board with simple drawings of shapes and a sun (no letters), cubbies with tiny backpacks, a reading corner with cushions and books, a big window with green trees outside. Open floor in the middle. | 8 + tập ở trường |
| 🖼️ <mark>**bg-preschool-playground**</mark> | The preschool playground on a sunny day: a small slide on the left, a **sandbox with a red bucket and a blue shovel** in the front right, a little climbing frame, a low colorful fence, trees, white clouds. Open ground in the middle. | 8 + tập ở trường |

### Riêng từng tập

| Tên file | Prompt | Tập |
|---|---|---|
| 🖼️ <mark>**bg-bathroom-babybath**</mark> | The family's bright aqua bathroom (same tiles and round mirror as the other bathroom pictures). **A small white bathtub on a low stand in the center, full of soft white bubbles, with a yellow rubber duck floating, nobody in it**; a fluffy towel with little bear ears on a hook, a bottle of shampoo. **The room is completely empty: no people, no babies, no animals, nobody in the bed or crib.** | 2 |
| 🖼️ <mark>**bg-market-fruit**</mark> | A cheerful outdoor fruit market in the morning, wooden stalls with striped awnings. **Front left stall: red and green apples (around 25% of the width). Middle stall: a pile of yellow bananas (around 50%). Right stall: oranges and purple grapes (around 75%).** Fruit at about 55% of the picture height, baskets, a little paper bag, open street in the middle. | 6 |
| 🖼️ <mark>**bg-farm-yard**</mark> | Grandma's small countryside farm on a sunny day: **a friendly black-and-white cow behind a wooden fence on the left (around 20% of the width)**, **a pink pig in a little pen on the right (around 80%)**, a red barn in the back, green hills, a farmhouse porch, sunflowers, a dirt path across the middle. | 7 |
| 🖼️ <mark>**bg-farm-henhouse**</mark> | Inside the farm yard next to a cute wooden henhouse: a **straw nest with brown eggs**, a **mother hen**, **five fluffy yellow chicks** on the ground, a small water dish, scattered grain, the red barn in the background. | 7 |

---

### Đồ vật của tập 1 (ảnh PNG nền trong suốt)

Studio đã tự vẽ **bình sữa** (khi `@pose Mom feed`) và **khăn quấn sơ sinh** (khi `@age Mia newborn`), cùng nét vẽ với nhân vật, nên video không cần ảnh đồ vật. Các ảnh dưới đây dùng cho thumbnail, thẻ cuối phim, bài đăng cộng đồng hay sticker, hoặc khi bạn muốn bản vẽ tay đẹp hơn để thay vào sau.

**Câu style cho đồ vật** (dán vào đầu mỗi prompt bên dưới):
> Cute 2D cartoon object in the same style as a children's picture book: soft pastel colours, clean dark-brown outline, gentle soft shading, a single object centred, isolated on a fully transparent background, no people, no babies, no hands, no animals, no text, no letters, no ground shadow, square 1024x1024.

| Ảnh | Prompt (ghép sau câu style đồ vật) | Dùng ở |
|---|---|---|
| 🟡 🍼 <mark>**prop-baby-bottle**</mark> (nên có cho tập 1) | A feeding bottle on its own, lying at a slight angle: clear plastic body two-thirds full of white milk, a pink screw collar, a soft beige silicone teat, three small measuring lines on the side. | Cảnh bú sữa, thumbnail |
| 🛏️ <mark>**prop-bassinet**</mark> | A clear newborn bassinet on a white rolling stand, seen from the long side, low sides, a small pink blanket folded inside. | Trang trí, thumbnail |
| 🎀 <mark>**prop-pacifier**</mark> | A pacifier on its own, with a pink heart-shaped shield and a white ring handle. | Sticker, bài đăng |
| 🧸 <mark>**prop-rattle**</mark> | A rattle on its own: a round yellow head with small stars and a mint handle. | Sticker, tập 2 |
| 🟡 🎈 <mark>**prop-welcome-balloons**</mark> (nên có cho tập 1) | A bunch of three balloons, pink, mint and pale yellow, one of them heart-shaped, curly white ribbons, no letters. | Thumbnail tập 1 |
| 🐶 <mark>**prop-john-dog-bed**</mark> | A round blue dog bed with a soft white rim and a white paw print on the front. | Sticker, trang trí |

Lưu ảnh vào `scripts/cartoon/art/shared/props/` (đồ dùng lại nhiều tập) hoặc `scripts/cartoon/art/mia-01-hello-baby/props/` (chỉ tập 1). Ảnh tạo ra thường có nền trắng: xoá nền bằng công cụ xoá nền bạn quen dùng trước khi dùng.

## 8. Từng tập: cảnh nào dùng ảnh nào

| Tập | Cảnh → ảnh nền | Dùng lại | Mới |
|---|---|---|---|
| 1 Hello, Baby Mia! | Bệnh viện (mẹ bế bé) → hospital-room · Về nhà, bú bình (`@pose Mom feed`) → nursery-day · Ngủ → nursery-night | — | 3 |
| 2 Peekaboo! | Ú òa, bóng đỏ → living-playmat · Tắm → bathroom-babybath · Ru ngủ → nursery-night | nursery-night | 2 |
| 3 Mia's First Word | Sáng sinh nhật → kitchen-highchair · Tiệc → living-party · Tối → nursery-night | nursery-night | 2 |
| 4 More, Please! | Ăn sáng → kitchen-highchair · Xếp khối → living-playmat · Bố đi làm → living-morning | cả 3 | 0 |
| 5 Big Tree, Red Bird | Dạo hồ → park-pond · Xích đu → park-swing · Ra về → park-pond | cả 3 | 0 |
| 6 I Want an Apple! | Chợ → market-fruit · Rửa táo → kitchen-cooking · Bố về → living-evening | 2 | 1 |
| 7 What's That, Grandma? | Trang trại → farm-yard · Nhặt trứng → farm-henhouse · Ra về → farm-yard | — | 2 |
| 8 First Day at School | Chuẩn bị → bedroom-morning · Lớp → preschool-classroom · Ra chơi → preschool-playground | bedroom-morning | 2 |
| 9 When I Was a Baby | Tiệc 4 tuổi → living-party · Xem album → living-evening · Kể chuyện → bedroom-night | cả 3 | 0 |
| 10 Mia's Busy Day | Đã xong | 15 ảnh | 0 |

---

## 9. Dựng một tập

Ví dụ với tập 1. Chạy từ thư mục `xuong-video-shorts/san-xuat-video` (ảnh, âm thanh, font của app vẫn đọc từ `~/Desktop/babys_say`, đổi bằng biến `BABYS_SAY_APP`):

```bash
# 1. Đọc lời thoại (chỉ đọc lại những câu đã sửa)
python3 scripts/cartoon/synth-cartoon-voices.py scripts/cartoon/mia-01-hello-baby.cartoon.txt
# 2. Thẻ cuối phim, rồi xem thử từng câu thoại (ảnh JPG) trước khi xuất video dài
python3 scripts/cartoon/make-cartoon-youtube-assets.py end-card mia-01-hello-baby
node scripts/cartoon/build-cartoon-video.mjs scripts/cartoon/mia-01-hello-baby.cartoon.txt --frames
# 3. Xuất video, rồi tạo ảnh thumbnail, tiêu đề, mô tả YouTube
node scripts/cartoon/build-cartoon-video.mjs scripts/cartoon/mia-01-hello-baby.cartoon.txt
python3 scripts/cartoon/make-cartoon-youtube-assets.py youtube mia-01-hello-baby
# 4. (Tuỳ chọn) gói dự án để mở trên web studio bằng ?mau=mia-01-hello-baby
node scripts/cartoon/build-cartoon-video.mjs scripts/cartoon/mia-01-hello-baby.cartoon.txt --project
```

Cảnh nào có bàn che người ngồi sau, ví dụ cảnh ăn tối: tạo lớp cận cảnh bằng `python3 scripts/cartoon/make-foreground-layer.py shared <tên-ảnh>`.

**Tiếng thật thay giọng máy:** đặt `@sfx <tên>` ngay trước một câu thoại, câu đó sẽ là tiếng thật thay vì giọng đọc (khóc, ê a, chó sủa). Phụ đề vẫn hiện chữ của câu. File ở `scripts/cartoon/art/shared/sfx/` (hoặc `art/<tập>/sfx/`): `newborn-cry-twice`, `newborn-cry-once`, `baby-ooh`, `baby-aah`, `baby-aah-ooh`, `baby-mmm`, `dog-woof-twice`. Nguồn và giấy phép ở `SOURCES.txt`. Riêng tiếng chó sủa cần ghi nguồn, và mô tả YouTube tự thêm dòng đó.

**Người trên ảnh nền:** mọi nhân vật được vẽ bằng 80% cỡ mặc định của studio để cân với nôi, giường, cửa. Muốn khác thì ghi `sc=` trong `@pose`.

---

## 10. Động tác cho em bé, và việc còn lại

- **Bò** (`crawl`, tag `[crawl]` hoặc `[bò]`, hay lời thoại có "tập bò", "crawl"): chống tay và đầu gối xuống sàn, bò chậm tới trước rồi dừng lại ở tư thế bò. Đã dùng ở tập 2.
- **Bế em bé** (`carry`, tag `[carry]` hoặc `[bế]`, hay lời thoại có "bế", "carry", "pick you up", "up you go"): người lớn bế em bé (`baby` hoặc `toddler`) trong cảnh lên hông. Tay bên em bé đỡ mông, tay kia vòng trước người. Nếu lời thoại gọi tên em bé thì bế đúng bé đó, không thì bế bé đứng gần nhất. Kịch bản viết `@pose Mom carry` để mẹ bế suốt cảnh, kèm `@pose Mia .` để Mia có mặt ở mọi câu. Đã dùng ở tập 1 (mẹ bế về nhà, cho bú) và tập 3 (bố bế trong tiệc sinh nhật).
- Khi Mia ngồi (`sit`), studio vẽ thêm một chiếc ghế đẩu gỗ dưới người. Ở ghế ăn em bé và trong chậu tắm, chỗ này cần xem lại khi có ảnh nền.
- Vị trí nằm và ngồi trong kịch bản (`@pose … at= dy= sc=`) đang theo bố cục ghi trong prompt. Có ảnh thật thì xem thử bằng `--frames` rồi chỉnh vài con số, như đã làm với cảnh giường ngủ của tập 10.
