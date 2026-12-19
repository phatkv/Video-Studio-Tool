#!/usr/bin/env python3
"""Pictures and text around a studio cartoon (build-cartoon-video.mjs), in the promo videos' look.

    python3 scripts/cartoon/make-cartoon-youtube-assets.py end-card mia-busy-day    # before the build
    python3 scripts/cartoon/make-cartoon-youtube-assets.py youtube mia-busy-day     # after the build

end-card:  build/cartoon/<name>/end-card.png, the Baby Says card that closes the video (1920x1080).
youtube:   youtobe videos/cartoon-<name>/: the video (loudness -14 LUFS like the promos), a 1280x720
           thumbnail, <name>.txt (title, description with chapters, tags) and the screenplay .md made
           from the same scripts/cartoon/<name>.cartoon.txt the video was built from.
"""
import importlib.util
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "promo_video"))
from PIL import Image, ImageDraw  # noqa: E402

from promo_graphics import THEMES, background, font, set_lang  # noqa: E402
from promo_media import FFMPEG, ROOT, shots  # noqa: E402
from promo_text import pill, rich_text  # noqa: E402
import promo_youtube_meta_en as EN  # noqa: E402
import cartoon_thumbnail  # noqa: E402

_spec = importlib.util.spec_from_file_location("youtube_meta", HERE.parent / "make-youtube-meta.py")
YT = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(YT)  # its _phone/_brand/tags_for: the same phone, brand pill and tag budget as the promos

META = {
    "mia-busy-day": dict(
        title="Mia's Busy Day 🌞 Daily Routine in English for Kids | Family Cartoon",
        lead=("Spend a whole day with Mia and her family, from good morning to goodnight! In this cartoon "
              "kids hear simple, everyday English: waking up, brushing teeth, getting dressed, breakfast, "
              "the park, cooking, cleaning up, bath time, family dinner and a bedtime story.\n\n"
              "🗣 Voices: Mia speaks with Baby Says' girl voice; Mom and Dad with the app's grown-up voices.\n"
              "📚 Words to learn: wake up, brush my teeth, wash my face, T-shirt, pants, socks, shoes, "
              "pancakes, milk, carrot, tomato, broccoli, duck, bubbles, pajamas, moon, star.\n"
              "💬 Phrases: Good morning! · Here you are. · Thank you! · Good job! · I love you. · Sweet dreams."),
        hashtags=["#LearnEnglish", "#EnglishForKids", "#KidsCartoon", "#DailyRoutine", "#babysays"],
        tags=["daily routine in english", "english for kids", "kids cartoon in english", "family cartoon",
              "english conversation for kids", "learn english with cartoons", "morning routine for kids",
              "bedtime routine", "basic english", "esl kids", "english listening for kids"],
        theme="pink", pill="Family cartoon · Easy English", headline="Mia's\n[Busy Day]",
        sub="Daily routine in English", thumb_at=0.55,
    ),
}
def _series(ep, name, title, headline, sub, theme, story, words, phrases, tags, thumb_zoom=1.3):
    """One episode of "Mia Grows Up" (youtobe videos/cartoon-mia-series/mia-series-bible.md): same layout, voice note and
    series tags for every episode, so the playlist looks like one show."""
    return name, dict(
        title=f"{title} | Mia Grows Up Ep {ep} · English for Kids",
        lead=(f"{story}\n\nMia Grows Up follows Mia from her very first day to talking like a big girl: one stage of "
              "learning to speak in every episode.\n\n"
              "🗣 Voices: Mia speaks with Baby Says' girl voice; her family with the app's grown-up voices.\n"
              f"📚 Words to learn: {words}.\n💬 Phrases: {phrases}"),
        hashtags=["#LearnEnglish", "#EnglishForKids", "#KidsCartoon", "#MiaGrowsUp", "#babysays"],
        tags=tags + ["mia grows up", "english for kids", "kids cartoon in english", "family cartoon",
                     "learn english with cartoons", "first words", "baby talk", "esl kids", "english listening for kids"],
        theme=theme, pill=f"Mia Grows Up · Ep {ep}", headline=headline, sub=sub, thumb_at=0.4, thumb_zoom=thumb_zoom)


META.update(dict([
    _series(1, "mia-01-hello-baby", "Hello, Baby Mia! 👶", "Hello,\n[Baby Mia!]", "Mia is born!", "mint",
            "Baby Mia is born! Mommy and Daddy say hello, John the puppy meets her, she drinks her milk and falls asleep under the moon.",
            "hello, baby, Mommy, Daddy, milk, sleep, moon, love", "Hello, baby! · I am Mommy. · Goodnight. · We love you.",
            ["newborn baby cartoon", "hello baby", "bedtime for babies"]),
    _series(2, "mia-02-peekaboo", "Peekaboo! 🙈 Baby Mia Babbles", "[Peekaboo!]", "Ba-ba-ba! Mia babbles", "peach",
            "Six-month-old Mia plays peekaboo, rolls a red ball, splashes in her bath and says ba-ba-ba and ma-ma-ma.",
            "peekaboo, ball, red, roll, duck, splash, bath", "Where is Mia? · Peekaboo! · Splash, splash!",
            ["peekaboo song", "baby babbling", "bath time for babies"], thumb_zoom=1.18),
    _series(3, "mia-03-first-word", "Mia's First Word 🎂 Mama! Dada!", "Mia's\n[First Word]", "Her first birthday", "pink",
            "It's Mia's first birthday! Balloons, a cake with one candle, Grandma visits, and Mia says her first words: Mama and Dada!",
            "birthday, one, cake, candle, balloon, Mama, Dada", "Happy birthday! · Say Mama. · Her first words!",
            ["first words for babies", "first birthday", "mama dada"]),
    _series(4, "mia-04-more-please", "More, Please! 🍌 Mia's First Words", "More,\n[Please!]", "One word at a time", "peach",
            "Mia says one word at a time: more, up, no, uh-oh, ball, dog and bye-bye. Breakfast, a block tower and Daddy goes to work.",
            "more, please, all done, up, ball, dog, bye-bye", "More, please! · All done! · Uh-oh! · Bye-bye!",
            ["more please", "toddler first words", "baby sign words"]),
    _series(5, "mia-05-bye-bye-john", "Big Tree, Red Bird 🌳 Two-Word Talk", "Big Tree,\n[Red Bird!]", "Two words together", "mint",
            "At the park Mia puts two words together: big tree, red bird, duck swim, more swing, John come!",
            "big, tree, bird, duck, swim, swing, tired", "Big tree! · More swing! · Bye-bye, duck!",
            ["two word phrases", "toddler talk", "park for kids"]),
    _series(6, "mia-06-i-want-apple", "I Want an Apple! 🍎 Fruits and Colors", "I Want an\n[Apple!]", "Fruits and colors", "pink",
            "Mia speaks in short sentences at the fruit market: I want an apple, I like bananas, I help Mommy!",
            "apple, banana, orange, red, yellow, green, wash, cut", "I want an apple! · I like bananas! · This is for you.",
            ["fruits for kids", "colors for kids", "i want"]),
    _series(7, "mia-07-whats-that", "What's That, Grandma? 🐄 Farm Animals", "What's That,\n[Grandma?]", "Questions on the farm", "mint",
            "Mia visits Grandma's farm and asks question after question: what's that, why does the cow say moo, how many chicks?",
            "cow, pig, chick, egg, nest, farm, one to five", "What's that? · Why? · How many? · Come back soon!",
            ["farm animals for kids", "asking questions", "animal sounds"]),
    _series(8, "mia-08-first-day-school", "Mia's First Day at School 🎒", "First Day\n[at School]", "Making a new friend", "blue",
            "Mia goes to preschool for the first time, says her name and age, meets her teacher and makes a friend, Emma.",
            "name, school, teacher, friend, share, scared, miss", "My name is Mia. · Let's share! · See you tomorrow!",
            ["first day of school", "preschool", "making friends"]),
    _series(9, "mia-09-birthday-story", "When I Was a Baby 🧸 Mia Tells a Story", "When I Was\n[a Baby]", "Mia is four!", "lavender",
            "Mia turns four, looks at her baby photos and remembers how she learned to talk, then tells her own bedtime story.",
            "four, present, teddy bear, photo, story, was", "When I was a baby… · Once upon a time… · The end!",
            ["storytelling for kids", "birthday", "past tense for kids"]),
]))


EN_TAGS = [t for t in EN.BASE_TAGS if "japanese" not in t and t != "shorts"]


def out_dir(name):
    return ROOT / "youtobe videos" / f"cartoon-{name}"


def end_card(name):
    """Promo card that closes the video: "Learn English with Mia!", the words this episode taught (so the card follows on from
    the story) and three English app screens fanned out (topics, bedtime story, word games) to show what the app holds."""
    W, H = 1920, 1080
    canvas = background((W, H), "blue").convert("RGBA")
    accent = THEMES["blue"][2]
    canvas.alpha_composite(YT._brand("blue").resize((390, 78), Image.LANCZOS), (130, 110))
    title = rich_text("Learn English\nwith [Mia]!", 112, accent, 1000, "left")
    canvas.alpha_composite(title, (122, 215))
    y = 250 + title.height
    m = re.search(r"Words to learn: ([^\n]+?)\.(\n|$)", META[name]["lead"])
    words = [w.strip() for w in m.group(1).split(",")][:10] if m else []
    if words:
        ImageDraw.Draw(canvas).text((134, y), "Words in this episode", font=font(44, "Bold"), fill=(43, 35, 64, 255))
        x, y = 130, y + 72
        for w in words:  # word chips, wrapping inside the left half
            chip = pill(w, 38, (255, 255, 255), accent)
            if x + chip.width > 1030:
                x, y = 130, y + chip.height + 16
            canvas.alpha_composite(chip, (x, y))
            x += chip.width + 16
        y += 90
    ImageDraw.Draw(canvas).text((134, y + 10), "Topics · stories · games · role-play", font=font(44, "SemiBold"),
                                fill=(43, 35, 64, 255))
    canvas.alpha_composite(pill("Free on the App Store · Google Play", 46, accent), (130, y + 90))
    # three phones (the vi screenshots: there the app teaches English; the en-US set teaches Chinese): story behind on the left, games behind on the right, the picture-word topic in front
    for shot, ang, cx, sz in [("05-story.png", 9, 1300, .9), ("08-games.png", -9, 1690, .9), ("02-topic.png", 0, 1495, 1)]:
        ph = YT._phone(Image.open(shots("vi") / shot).convert("RGB"), round(470 * sz), round(800 * sz))
        ph = ph.rotate(ang, Image.BICUBIC, expand=True)
        canvas.alpha_composite(ph, (cx - ph.width // 2, (H - ph.height) // 2 + (0 if sz == 1 else 30)))
    path = ROOT / "build/cartoon" / name / "end-card.png"
    path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(path)
    print("end card ->", path)


def _frame(video, t):
    return YT._frame(video, t)


def thumbnail(name, video, dur):
    """The episode's own frame (the opening scene, no title, no bubble) under a sticker-style title: cartoon_thumbnail.py."""
    M = META[name]
    src = ROOT / "build/cartoon" / name / "thumb-source.png"
    shot = Image.open(src) if src.exists() else _frame(video, dur * M["thumb_at"])
    return cartoon_thumbnail.make(shot, M["headline"], M["sub"], M["pill"], THEMES[M["theme"]][2], YT._brand(M["theme"]),
                                  M.get("thumb_zoom", 1.3))


def screenplay(name):
    """The human-readable script: same lines as the video, Vietnamese scene notes from the # headings."""
    src = (HERE / f"{name}.cartoon.txt").read_text(encoding="utf-8").splitlines()
    out = [f"# {META[name]['headline'].replace(chr(10), ' ').replace('[', '').replace(']', '')} — Kịch bản phim hoạt hình",
           "", "Phim hoạt hình 16:9 cho bé 3–7 tuổi: một ngày sinh hoạt của gia đình Mia, nói tiếng Anh cơ bản. "
           "Video dựng bằng Xưởng Video Shorts từ chính file `scripts/cartoon/" + name + ".cartoon.txt`.", "",
           "| Nhân vật | Mô tả | Giọng |", "|---|---|---|",
           "| **Mia** | Bé gái 6 tuổi, tóc hai chỏm, áo hồng | `en-US-AnaNeural` (giọng bé gái của Baby Says) |",
           "| **Mom** | Mẹ, tóc dài, áo tím | `en-US-JennyNeural` (giọng nữ của Baby Says) |",
           "| **Dad** | Bố, đeo kính, áo xanh | `en-US-GuyNeural` (giọng nam của Baby Says) |",
           "| **John** | Chú cún nhỏ | Tiếng chó sủa thật khi có `@sfx` (không đọc bằng máy) |", ""]
    for raw in src:
        line = raw.strip()
        if line.startswith("#"):
            head, _, note = line.lstrip("# ").partition("|")
            out += ["", f"## {head.strip()}", "", f"*{note.strip()}*", ""]
        elif line.startswith("("):
            out.append(f"*{line}*  ")
        elif m := re.match(r"^([A-Z][\w ]{0,23}?)\s*:\s*(.+)$", line):
            if m.group(1).lower() in ("characters", "title", "setting"):
                continue
            text = re.sub(r"\s*\[[^\]]*\]", "", m.group(2)).strip()
            acts = ", ".join(a for a in re.findall(r"\[([^\]:]+)\]", m.group(2)))
            out.append(f"**{m.group(1).upper()}:** {text}{f' *({acts})*' if acts else ''}  ")
    path = out_dir(name) / f"{name}-script.md"
    path.write_text("\n".join(out) + "\n", encoding="utf-8")
    return path


def youtube(name):
    build = ROOT / "build/cartoon" / name
    ch = json.loads((build / "chapters.json").read_text())
    dest = out_dir(name)
    dest.mkdir(parents=True, exist_ok=True)
    video = dest / f"baby-says-cartoon-{name}-16x9.mp4"
    # The clean cut (build-cartoon-video.mjs --no-subs) when there is one: the app shows its own subtitle under the
    # player, and YouTube gets the subtitle as a caption track (.en.vtt / .en.srt), so both can switch it off.
    clean = build / f"{name}-no-subs.mp4"
    src = clean if clean.exists() else build / f"{name}.mp4"
    if clean.exists():
        for f, to in (("subs.json", f"baby-says-cartoon-{name}.subs.json"), (f"{name}.en.vtt", f"baby-says-cartoon-{name}.en.vtt"),
                      (f"{name}.en.srt", f"baby-says-cartoon-{name}.en.srt")):
            shutil.copyfile(build / f, dest / to)
    # Same loudness as every promo: -14 LUFS, video stream copied untouched.
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(src), "-c:v", "copy",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-movflags", "+faststart", str(video)], check=True)
    thumbnail(name, video, ch["duration"]).save(dest / f"baby-says-cartoon-{name}-16x9.jpg", quality=92)
    M = META[name]
    # Real sounds ("@sfx <name>", art/shared/sfx/SOURCES.txt) whose licence asks for a credit in the description
    used = set(re.findall(r"^\s*@sfx\s+(\S+)", (Path(__file__).parent / f"{name}.cartoon.txt").read_text(encoding="utf-8"), re.M))
    credits = sorted({c for k, c in SFX_CREDIT.items() if k in used})
    credit = ("🔊 Sound credits\n" + "\n".join(credits) + "\n\n") if credits else ""
    stamp = lambda s: f"{s // 60}:{s % 60:02d}"  # noqa: E731
    chapters = "\n".join(f"{stamp(c['t'])} {c['title']}" for c in ch["chapters"])
    text = (f"TITLE ({len(M['title'])} {EN.TITLE_LABEL})\n{M['title']}\n\nDESCRIPTION\n{M['lead']}\n\n"
            f"⏱ Chapters\n{chapters}\n\n{credit}{EN.FOOTER}\n\n{' '.join(M['hashtags'])}\n\n"
            f"TAGS\n{', '.join(YT.tags_for(M['tags'], EN_TAGS))}\n")
    (dest / f"baby-says-cartoon-{name}-16x9.txt").write_text(text, encoding="utf-8")
    print("youtube ->", dest, "\nscreenplay ->", screenplay(name))


SFX_CREDIT = {"dog-woof-twice": 'Dog bark: "Barking of a dog" by Amada44, CC BY-SA 3.0, via Wikimedia Commons '
                                 "(https://commons.wikimedia.org/wiki/File:Barking_of_a_dog.ogg)"}


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("end-card", "youtube") or sys.argv[2] not in META:
        raise SystemExit(__doc__)
    set_lang("en")
    {"end-card": end_card, "youtube": youtube}[sys.argv[1]](sys.argv[2])
