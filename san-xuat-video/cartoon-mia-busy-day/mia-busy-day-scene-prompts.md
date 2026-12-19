# Mia's Busy Day — Prompt tạo khung cảnh và đồ vật

Mục tiêu: hình ảnh khớp với lời thoại. Hiện studio chỉ vẽ căn phòng chung chung và nhân vật. Vì vậy những thứ Mia nói tới (bàn chải, bánh kếp, đàn vịt, bọt xà phòng, nồi canh…) không hề xuất hiện trên màn hình.

Bộ prompt có hai loại ảnh:

- **Ảnh nền (BG):** khung cảnh trống, không có nhân vật. Studio đặt ảnh làm nền cảnh (`place: media`) rồi vẽ Mia, bố, mẹ và John đứng lên trên.
- **Đồ vật (PROP):** ảnh PNG nền trong suốt. Mỗi đồ vật hiện ra đúng câu thoại nhắc tới nó, đặt trên tay nhân vật, trên bàn, hoặc trong khung chữ to.

Lưu file đúng tên dưới đây, mình sẽ tự nối vào video:
- Ảnh nền: `scripts/cartoon/art/shared/bg/<tên>.png`, kích thước 1920×1080.
- Đồ vật: `scripts/cartoon/art/mia-busy-day/props/<tên>.png`, 1024×1024, nền trong suốt.

---

## ✅ Danh sách ảnh cần tạo (tick khi xong)

**🖼️ Ảnh nền — 15 ảnh, 1920×1080, lưu vào `scripts/cartoon/art/shared/bg/`**

- [x] <mark>bg-bedroom-morning.png</mark>
- [x] <mark>bg-bedroom-morning-made.png</mark>
- [x] <mark>bg-bathroom-sink.png</mark>
- [x] <mark>bg-bedroom-wardrobe.png</mark>
- [x] <mark>bg-kitchen-breakfast.png</mark>
- [x] <mark>bg-park-pond.png</mark>
- [x] <mark>bg-park-swing.png</mark>
- [x] <mark>bg-kitchen-cooking.png</mark>
- [x] <mark>bg-bedroom-messy.png</mark>
- [x] <mark>bg-bedroom-tidy.png</mark>
- [x] <mark>bg-living-evening.png</mark>
- [x] <mark>bg-bathroom-bath.png</mark>
- [x] <mark>bg-kitchen-dinner.png</mark>
- [x] <mark>bg-bedroom-night.png</mark>
- [x] <mark>bg-living-morning.png</mark>

**🧸 Đồ vật — 35 ảnh, 1024×1024 nền trong suốt, lưu vào `scripts/cartoon/art/mia-busy-day/props/`**

- [ ] <mark>prop-toothbrush.png</mark>
- [ ] <mark>prop-water-splash.png</mark>
- [ ] <mark>prop-towel.png</mark>
- [ ] <mark>prop-hairbrush.png</mark>
- [ ] <mark>prop-tshirt-yellow.png</mark>
- [ ] <mark>prop-pants-blue.png</mark>
- [ ] <mark>prop-skirt-pink.png</mark>
- [ ] <mark>prop-socks.png</mark>
- [ ] <mark>prop-shoes.png</mark>
- [ ] <mark>prop-pancakes.png</mark>
- [ ] <mark>prop-milk.png</mark>
- [ ] <mark>prop-orange-juice.png</mark>
- [ ] <mark>prop-coffee.png</mark>
- [ ] <mark>prop-sun-hat.png</mark>
- [ ] <mark>prop-red-bird.png</mark>
- [ ] <mark>prop-duck.png</mark>
- [ ] <mark>prop-carrot.png</mark>
- [ ] <mark>prop-tomato.png</mark>
- [ ] <mark>prop-broccoli.png</mark>
- [ ] <mark>prop-soup-pot.png</mark>
- [ ] <mark>prop-teddy.png</mark>
- [ ] <mark>prop-blocks.png</mark>
- [ ] <mark>prop-ball.png</mark>
- [ ] <mark>prop-dog-food.png</mark>
- [ ] <mark>prop-dog-water.png</mark>
- [ ] <mark>prop-rubber-duck.png</mark>
- [ ] <mark>prop-bubbles.png</mark>
- [ ] <mark>prop-pajamas.png</mark>
- [ ] <mark>prop-rice.png</mark>
- [ ] <mark>prop-chicken.png</mark>
- [ ] <mark>prop-dishes.png</mark>
- [ ] <mark>prop-storybook.png</mark>
- [ ] <mark>prop-little-star.png</mark>
- [ ] <mark>prop-moon.png</mark>
- [ ] <mark>prop-tablet.png</mark>

Mục 4 (bảng chỗ chưa khớp) không cần tạo ảnh: phần đó mình làm trong studio.

---

## 1. Câu style chung (dán vào đầu mọi prompt)

**Ảnh nền:**
> Cute kawaii 2D cartoon background for a preschool animation, soft pastel colors, clean rounded vector shapes with soft warm-brown outlines, gentle flat shading with light gradients, bright and cozy, straight-on eye-level view like a theatre stage, 16:9. No people, no characters, no text, no letters, no logos, no watermark. Keep the lower middle of the picture as open, empty floor where characters will stand; put furniture and details at the sides and in the back.

**Đồ vật:**
> A single object, cute kawaii 2D cartoon sticker style matching a pastel preschool animation, rounded shapes, soft warm-brown outline, simple flat shading with one soft highlight, centered, isolated on a fully transparent background, no text, no ground shadow, no other objects.

Mẹo để các ảnh đồng bộ:
- Dùng cùng một seed hoặc "style reference" cho mọi ảnh.
- Gắn ảnh nền đầu tiên (`bg-bedroom-morning`) làm ảnh tham chiếu style khi tạo các ảnh sau.

---

## 2. Ảnh nền theo cảnh

Mỗi cảnh trong kịch bản có thể cần 1–2 nền. Câu thoại liên quan ghi trong ngoặc.

| # | Tên file | Prompt (ghép sau câu style chung) |
|---|---|---|
| 1 | 🖼️ <mark>**bg-bedroom-morning**</mark> | A little girl's bedroom in the early morning. Lilac walls with small dots, a big window with **pink curtains half open** and warm sunlight streaming in, a blue sky with a smiling sun and a small bird on the window sill. On the right, a single bed with a **white pillow and a pink blanket, messy**. A small round **dog bed** on the floor near the bed. A star-shaped wall frame and a shelf with toys. Soft pink rug. *(Good morning, open the curtains, make your bed)* |
| 1b | 🖼️ <mark>**bg-bedroom-morning-made**</mark> | Same bedroom, same angle, but the bed is **neatly made**, pillow fluffed, blanket folded, curtains fully open. *(Pillow here, blanket here. All done!)* |
| 2 | 🖼️ <mark>**bg-bathroom-sink**</mark> | A bright kids' bathroom. Aqua tiles, a round mirror above a white sink on the left, with a small **step stool** in front of it. On the sink: a cup with a **pink toothbrush** and a blue one, toothpaste, soap. A **fluffy yellow towel** on a hook, a hairbrush on a shelf. A bathtub at the far right (empty, curtain half closed). *(brush teeth, wash face, towel, comb hair)* |
| 3 | 🖼️ <mark>**bg-bedroom-wardrobe**</mark> | The same girl's bedroom (lilac walls) seen toward the other wall: a **wide-open wooden wardrobe** on the left with hanging clothes, including a **bright yellow T-shirt**, **blue pants** and a **pink skirt**; a little bench with **white socks** and **red sneakers** below it. A full-length mirror on the right. *(What do you want to wear today?)* |
| 4 | 🖼️ <mark>**bg-kitchen-breakfast**</mark> | A sunny family kitchen in the morning with a dining table at the front. On the table: a plate with a **stack of pancakes** with butter and honey, a **glass of milk**, a **glass of orange juice**, a **coffee mug** with steam. Behind: a stove with a frying pan, a window with morning light, a fridge with children's drawings. **Two sun hats** hang by the door on the right. *(pancakes, milk, orange juice, coffee, hats)* |
| 5 | 🖼️ <mark>**bg-park-pond**</mark> | A green city park on a sunny day. A **big round tree** on the left with a **small red bird** on a branch. A **blue pond** on the right with **four yellow ducks** swimming. A light path across the middle, flowers and bushes, white clouds. *(big tree, red bird, four ducks in the pond)* |
| 5b | 🖼️ <mark>**bg-park-swing**</mark> | The same park, a little further on: a colorful **playground swing set** in the middle-left (one empty swing), a slide in the back, the pond small in the distance, sunny sky. *(Push me, Daddy! Higher!)* |
| 6 | 🖼️ <mark>**bg-kitchen-cooking**</mark> | The same family kitchen at noon, seen toward the counter: a **sink with running water**, a **cutting board** with a **carrot, a red tomato and broccoli**, a **big soup pot on the stove** with a little steam, a ladle, a small step stool by the counter. *(Vegetable soup, wash the vegetables, the pot is hot)* |
| 7 | 🖼️ <mark>**bg-bedroom-messy**</mark> | The girl's lilac bedroom in the afternoon, **toys everywhere on the floor**: a **teddy bear**, colorful **toy blocks**, a **red ball**, crayons. An empty **toy box** and an empty **wicker basket** by the wall. Two small **dog bowls** (food and water, empty) near the door. *(Oh no, look at your room! Toys are everywhere)* |
| 7b | 🖼️ <mark>**bg-bedroom-tidy**</mark> | Same room, same angle, now **tidy**: the teddy bear sits on the bed, the blocks are in the toy box, the ball is in the basket, the dog bowls are full (kibble and water). *(Your room is clean now. Here you go, John)* |
| 8 | 🖼️ <mark>**bg-living-evening**</mark> | A cozy living room in the late afternoon. A **front door** on the left, half open, with a coat rack and a work bag. A **comfy blue sofa** at the back with cushions, a small coffee table, a lamp, family photos on the wall, a window with an orange sunset. *(I'm home! Welcome home!)* |
| 9 | 🖼️ <mark>**bg-bathroom-bath**</mark> | The kids' bathroom in the evening, warm light. A **white bathtub full of white soap bubbles** in the middle-right with a **yellow rubber duck** floating on top, bubbles floating in the air, a bath mat, folded **star-pattern pajamas** on a little stool. *(bath time, rubber duck, so many bubbles, pajamas with stars)* |
| 10 | 🖼️ <mark>**bg-kitchen-dinner**</mark> | The same family kitchen in the evening, warm lamp light, dark blue window. A family dinner table: **a bowl of rice, a plate of chicken, a pot of vegetable soup**, three plates, a jug of water, a small flower vase. A sink with a few **dirty dishes** and a sponge on the side. *(Rice, chicken, vegetable soup; wash the dishes)* |
| 11 | 🖼️ <mark>**bg-bedroom-night**</mark> | The girl's bedroom at night. A window showing the **crescent moon and twinkling stars**, a **moon-shaped night light** glowing on the bedside table, a **storybook** on the table, the bed with a pink blanket on the right, a dog bed near it. Soft blue and purple tones, gentle glow. *(bedtime, the story about the little star)* |
| 12 | 🖼️ <mark>**bg-living-morning**</mark> | The same living room on a bright morning, curtains open, the blue sofa in the middle-back with cushions, a **tablet** on the coffee table. Cheerful and clean, sunlight. *(Learn English with Baby Says)* |

---

## 3. Đồ vật (PNG trong suốt)

Ghép mỗi prompt dưới đây sau câu style "Đồ vật". Cột "Khi nào hiện" ghi câu thoại làm đồ vật xuất hiện.

| Tên file | Prompt | Khi nào hiện / ở đâu |
|---|---|---|
| 🧸 <mark>**prop-toothbrush**</mark> | a small pink children's toothbrush with a blob of white toothpaste | "I brush my teeth" — trong tay Mia |
| 🧸 <mark>**prop-water-splash**</mark> | a cartoon splash of clear blue water with droplets | "Splash! It's cold!" — trước mặt Mia |
| 🧸 <mark>**prop-towel**</mark> | a fluffy folded yellow bath towel | "Here is your towel" — tay mẹ |
| 🧸 <mark>**prop-hairbrush**</mark> | a pink children's hairbrush | "let's comb your hair" — tay mẹ |
| 🧸 <mark>**prop-tshirt-yellow**</mark> | a bright yellow child's T-shirt with a small sun print | "My yellow T-shirt!" |
| 🧸 <mark>**prop-pants-blue**</mark> | a pair of child's blue pants | "Blue pants, please" |
| 🧸 <mark>**prop-skirt-pink**</mark> | a small pink pleated skirt | "Pants or a skirt?" |
| 🧸 <mark>**prop-socks**</mark> | a pair of white children's socks with pink stripes | "One sock, two socks!" |
| 🧸 <mark>**prop-shoes**</mark> | a pair of small red sneakers | "And my shoes" |
| 🧸 <mark>**prop-pancakes**</mark> | a stack of three fluffy pancakes on a plate with butter and honey | "I made pancakes" / "Three, please!" |
| 🧸 <mark>**prop-milk**</mark> | a glass of milk | "Milk, please" — trên bàn |
| 🧸 <mark>**prop-orange-juice**</mark> | a glass of orange juice with a straw | "milk or orange juice?" |
| 🧸 <mark>**prop-coffee**</mark> | a white coffee mug with a little steam | "do you want some coffee?" |
| 🧸 <mark>**prop-sun-hat**</mark> | a child's straw sun hat with a pink ribbon | "Let's put on our hats" |
| 🧸 <mark>**prop-red-bird**</mark> | a small round red bird, side view, happy | "And a red bird!" — trên cây |
| 🧸 <mark>**prop-duck**</mark> | a small yellow duckling swimming, side view | "four ducks" (dùng 4 lần) |
| 🧸 <mark>**prop-carrot**</mark> | an orange carrot with green leaves | "This is a carrot" |
| 🧸 <mark>**prop-tomato**</mark> | a shiny round red tomato | "A tomato!" |
| 🧸 <mark>**prop-broccoli**</mark> | a green broccoli floret that looks like a little tree | "this green one is broccoli" |
| 🧸 <mark>**prop-soup-pot**</mark> | a red soup pot with a lid slightly open and steam | "put them in the pot" |
| 🧸 <mark>**prop-teddy**</mark> | a brown teddy bear sitting | "The teddy bear goes on the bed" |
| 🧸 <mark>**prop-blocks**</mark> | three colorful toy blocks (red, blue, yellow) with letters A B C | "The blocks go in the box" |
| 🧸 <mark>**prop-ball**</mark> | a red and white kids' ball | "The ball goes in the basket" |
| 🧸 <mark>**prop-dog-food**</mark> | a blue dog bowl full of kibble | "Here you go, John" |
| 🧸 <mark>**prop-dog-water**</mark> | a blue dog bowl full of water | "And here is some water" |
| 🧸 <mark>**prop-rubber-duck**</mark> | a yellow rubber duck toy with an orange beak | "Can I bring my rubber duck?" |
| 🧸 <mark>**prop-bubbles**</mark> | a cluster of shiny soap bubbles with rainbow highlights | "So many bubbles!" |
| 🧸 <mark>**prop-pajamas**</mark> | a child's light blue pajama set with yellow stars | "My pajamas have stars on them" |
| 🧸 <mark>**prop-rice**</mark> | a bowl of white rice with chopsticks | "Rice, chicken…" |
| 🧸 <mark>**prop-chicken**</mark> | a plate of roast chicken drumsticks | "Rice, chicken…" |
| 🧸 <mark>**prop-dishes**</mark> | a stack of plates with soap foam and a sponge | "wash the dishes" |
| 🧸 <mark>**prop-storybook**</mark> | an open children's picture book with a star on the cover | "read me a story" — tay bố |
| 🧸 <mark>**prop-little-star**</mark> | a cute smiling yellow star character with a soft glow | "a little star lived in the sky" — hiện ở góc trên |
| 🧸 <mark>**prop-moon**</mark> | a cute smiling crescent moon | "she said hello to the moon" |
| 🧸 <mark>**prop-tablet**</mark> | a tablet computer, screen left blank white | Cảnh 12 — mình sẽ ghép ảnh chụp app Baby Says thật vào màn hình |

---

## 4. Chỗ lời thoại và động tác chưa khớp

Ký hiệu cột "Cần":
- **PROP:** chỉ cần hiện đồ vật.
- **ACT:** cần thêm động tác mới cho studio (hiện chưa có).
- **BG:** cần đổi nền giữa cảnh.

| Cảnh | Câu thoại | Hiện tại | Cần |
|---|---|---|---|
| 1 | "Can you open the curtains? … Hello, sun!" | Mia vẫy tay, rèm không đổi | BG: chuyển nền sang rèm mở; ACT `reach` (giơ tay kéo rèm) |
| 1 | "(John runs to Mia)" | John đứng yên | John chạy vào (`run`) |
| 1 | "Pillow here, blanket here" | Mia vỗ tay | BG: chuyển sang `bg-bedroom-morning-made` |
| 2 | "I brush my teeth. Brush, brush, brush!" | Mia nói, tay không cầm gì | PROP bàn chải trên tay + ACT `brush` (tay đưa lên xuống trước miệng) |
| 2 | "I wash my face… Splash!" | Mia ngạc nhiên | PROP tia nước + ACT `wash` (hai tay lên mặt) |
| 2 | "Here is your towel" / "comb your hair" | Mẹ nói | PROP khăn và lược trên tay mẹ; ACT `give` (đưa đồ) |
| 3 | "My yellow T-shirt!… Blue pants… socks… shoes" | Áo Mia luôn màu hồng | PROP từng món; đổi màu áo Mia sang vàng, quần xanh từ cảnh 3 trở đi cho khớp lời |
| 4 | "Breakfast is ready. I made pancakes" | Không có bàn ăn | BG bàn ăn + PROP bánh kếp; ACT `sit` (cả nhà ngồi) và `eat` |
| 4 | "Here you are" (đưa sữa) | Bố nói | ACT `give` + PROP ly sữa chuyển từ tay bố sang Mia |
| 4 | "Let's put on our hats" | Gật đầu | PROP mũ trên đầu Mia và bố ở cảnh công viên |
| 5 | "Where is the bird? It's on the tree!" | Nền công viên chung chung | BG có cây và chim đỏ; Mia chỉ đúng hướng cái cây |
| 5 | "Ducks! One, two, three, four" | Khung chữ "4 ducks" | BG hồ có 4 con vịt; mỗi lần đếm thì một con vịt nhún lên |
| 5 | "Push me, Daddy! Higher! … Wheee!" | Mia nhảy tại chỗ | BG xích đu + ACT `swing` (Mia ngồi đu qua lại, bố đẩy) |
| 6 | "Let's wash the vegetables… put them in the pot" | Đứng nói | BG quầy bếp + PROP rau lần lượt bay vào nồi; ACT `stir` cho mẹ |
| 7 | "Toys are everywhere" → "Your room is clean now" | Phòng không đổi | BG bừa → BG gọn |
| 7 | "Here you go, John. Eat your food" | John đứng | PROP bát thức ăn; John cúi ăn (ACT `eat` cho chó) |
| 8 | "(Mia runs to Dad)… Welcome home!" | Mia nhảy | Mia chạy tới (`run`) rồi ACT `hug` |
| 9 | "Look at the bubbles!" | Nền phòng tắm có sẵn bồn | Mia ngồi trong bồn (ACT `sit` + che nửa người) hoặc đứng cạnh bồn bọt; PROP vịt cao su |
| 9 | "My pajamas have stars on them" | Áo vẫn như cũ | Đổi trang phục Mia sang đồ ngủ sao từ câu này đến hết cảnh 11 |
| 10 | "Dinner time! Come to the table" | Đứng | BG bàn ăn tối; ACT `sit` |
| 10 | "wash the dishes… Teamwork!" | Nhảy, hoan hô | PROP chồng đĩa bên bồn rửa |
| 11 | "read me a story… Once upon a time" | Bố đứng nói | Mia nằm trên giường (ACT `lie`), bố ngồi cạnh (ACT `sit`) cầm PROP sách; PROP ngôi sao nhỏ + mặt trăng hiện lên khi kể |
| 12 | "With the Baby Says app…" | Đứng nói | Cả nhà ngồi sofa; PROP máy tính bảng có ảnh chụp app thật |

### Động tác mới cần thêm vào studio
`brush`, `wash`, `give`, `eat`, `lie` (nằm giường), `hug`, `swing`, `stir`, `reach`. (`sit` đã có sẵn, chỉ cần đặt đúng ghế, sofa, bàn trên ảnh nền.)

Ngoài ra cần đổi trang phục giữa phim: áo vàng và quần xanh từ cảnh 3, đồ ngủ sao từ cuối cảnh 9.
