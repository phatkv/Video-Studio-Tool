"""YouTube title, description, tags and thumbnail spec for each promo-zh video
(keys: promo_copy_zh.NAMES; written out by scripts/make-youtube-meta.py).

Facts are the app's own (slides-copy.json zh-CN): 23 个日常主题, 39 个场景,
越南、日本、韩国、中国等各国民间故事, 4 个年龄阶段, 5 种语言, 无需注册.
Game names as in app_zh.arb.
"""
from promo_youtube_links import ANDROID, IOS, WEB

TITLE_LABEL = "字"

FOOTER = f"""📲 免费下载 Baby Says：
• iPhone/iPad：{IOS}
• Android：{ANDROID}
• Web：{WEB}

✨ Baby Says – 儿童英语启蒙 App：
• 23 个日常主题，点图就能听标准发音
• 打招呼、上学、看望爷爷奶奶等 39 个角色扮演场景
• 用英语听中国、日本、韩国、越南的民间故事
• 单词游戏：图片单词测验、猜猜看、单词雨、单词漫步
• 4 个年龄阶段 · 5 种语言 · 无需注册"""

BASE_TAGS = ["baby says", "英语启蒙", "幼儿英语", "儿童英语", "英语app", "早教",
             "英语单词", "英语绘本", "english for kids", "shorts"]

VIDEOS = {
    "quiz": (
        "不识字也能玩英语！🚂 字母火车 #shorts",
        "Baby Says「图片单词测验」：识字的孩子听单词，点出正确的图片。"
        "还不识字的孩子有纯图片模式和「字母火车」——给空车厢放字母，按顺序认识 ABC。"
        "每答对一题得一颗星星！",
        ["#shorts", "#英语启蒙", "#ABC", "#幼儿英语", "#babysays"],
        ["字母火车", "字母启蒙", "ABC 儿童", "图片单词测验", "英语小测验", "不识字 幼儿",
         "alphabet for kids"],
        ("lavender", "图片单词测验", "[不识字]\n也能玩！", ("game", "quizkid", "train", 0, -0.5))),
    "rain": (
        "英语单词像下雨一样掉下来！⚡ 切图片 #shorts",
        "Baby Says「单词雨」：从掉落的单词里只接拼写正确的。"
        "掉落图片模式下，看云里的单词，切对图片！越快连击越高，边玩边练英语反应力。",
        ["#shorts", "#英语启蒙", "#英语单词", "#儿童英语", "#babysays"],
        ["单词雨", "英语单词游戏", "拼写练习", "反应力游戏", "儿童英语游戏", "word rain"],
        ("pink", "单词雨", "[切图片]\n太爽了！", ("game", "rain2", None, 0, -1.2))),
    "walk": (
        "用英语去散步 🗺️ 两张地图找单词 #shorts",
        "Baby Says「单词漫步」：选好伙伴和地点，听到单词就去找它。"
        "从屋子到院子，每张地图都有新单词——全部找到就解锁新地方！",
        ["#shorts", "#英语启蒙", "#英语单词", "#幼儿英语", "#babysays"],
        ["单词漫步", "英语找单词", "找东西游戏", "家居英语单词", "儿童英语听力", "word walk"],
        ("mint", "单词漫步", "[两张地图]\n找单词", ("game", "walk2", None, 0, -0.6))),
    "riddle": (
        "猜猜这是什么单词？🤔 英语拼写游戏 #shorts",
        "Baby Says「猜猜看」：读英文提示（点一下看中文），一个一个选字母，拼出神秘单词。"
        "拼出单词，加深记忆！",
        ["#shorts", "#英语单词", "#拼写", "#儿童英语", "#babysays"],
        ["猜猜看", "英语猜谜", "儿童拼写", "背单词 方法", "拼写练习", "spelling for kids"],
        ("peach", "猜猜看", "[神秘单词]\n是什么？", ("game", "riddle", None, 1, -1.0))),
    "level": (
        "孩子的英语是什么水平？🎯 水平测试 #shorts",
        "Baby Says「水平测试」：选单词组成句子，检验当前英语水平（附中文翻译）。"
        "了解水平，学得刚刚好！",
        ["#shorts", "#英语启蒙", "#英语水平", "#儿童英语", "#babysays"],
        ["英语水平测试", "儿童英语能力", "连词成句", "儿童英语语法", "level test"],
        ("blue", "水平测试", "孩子的英语\n是[什么水平]？", ("game", "level", None, 1, -1.0))),
    "story": (
        "用英语听《神笔马良》🖌️ 民间故事睡前读 #shorts",
        "中国民间故事《神笔马良》，用 Baby Says 的英语朗读来听。正在读的单词会发光，"
        "下面还有中文句子。每晚一个世界民间故事！",
        ["#shorts", "#睡前故事", "#神笔马良", "#英语绘本", "#babysays"],
        ["神笔马良 英语", "民间故事 英语", "英语故事 朗读", "睡前故事", "英语绘本 动画",
         "the magic paintbrush"],
        ("night", "民间故事", "用英语听\n[神笔马良]", ("art", "magic_paintbrush_ma_liang_1"))),
    "hook": (
        "孩子迷上手机？把玩的时间变成学英语的时间 😍 #shorts",
        "爸爸妈妈，孩子总盯着手机？有了 Baby Says，边玩边学英语："
        "看图学单词、戳泡泡、翻卡片、角色扮演对话，还有每晚一个故事。",
        ["#shorts", "#英语启蒙", "#育儿", "#早教", "#babysays"],
        ["孩子 玩手机", "育儿", "早教app", "边玩边学", "英语游戏", "幼儿 app"],
        ("pink", "爸爸妈妈看过来", "孩子迷上\n[手机]？", ("shot", "01-home.png"))),
    "full": (
        "Baby Says – 图片、游戏、故事，每天快乐学英语",
        "用 Baby Says 每天快乐学英语：精美插图、标准发音、孩子爱玩的游戏。"
        "看图学单词、角色扮演对话、反应训练、每晚听故事——"
        "家长可通过连续天数、学习时长和已学单词随时掌握孩子的进步。",
        ["#英语启蒙", "#儿童英语", "#babysays"],
        ["儿童英语app推荐", "幼儿英语启蒙app", "早教app推荐", "英语角色扮演", "app介绍"],
        ("blue", "认识 Baby Says", "每天快乐学\n[英语]", ("shot", "01-home.png"))),
}
