"""Chinese (Simplified) promo copy: a Chinese parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (zh-CN) wherever one
fits; game and mode names are the app's own (app_zh.arb: 图片单词测验, 猜猜看,
水平测试, 单词雨, 单词漫步). The zh site tour shares vi's clock. Chinese wraps
per character, so every headline carries its own \\n.
"""
LANG = "zh"
TOUR_LANG = "zh"  # build/site_tours_raw/zh.mp4: same clock as vi
FOLDER = "promo-zh"
CTA = 'App Store · Google Play 免费下载'
CHIPS = ['无需注册', '4 个年龄阶段', '5 种语言']
END = '每天边[玩]边说英语'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('zh', 'magic_paintbrush_ma_liang', 7), ('ja', 'momotaro', 4)]

FULL = {
    "hook": ("是不是很熟悉？", "只是在看手机…\n还是[边玩边学]？", "把看手机的时间变成学英语的时间"),
    "intro": ("认识 Baby Says", "快乐学[英语]", "精美插图、标准发音、孩子爱玩的游戏"),
    "words": ("单词", "看[图]学单词", "23 个日常主题，点图就能听"),
    "roleplay": ("对话", "[角色扮演]\n大胆开口", "39 个场景：打招呼、上学、看望爷爷奶奶…"),
    "reflex": ("反应", "[反应]训练\n脱口而出", "看到就说，记得更牢"),
    "games": ("游戏", "边[玩]边学", "涂色、戳泡泡、翻卡片、单词雨…"),
    "stories": ("故事", "每晚听[故事]", "越南、日本、韩国、中国等各国民间故事"),
    "parents": ("家长专区", "随时掌握[进步]", "连续天数、学习时长和已学单词"),
}
HOOK = {
    "open": ("爸爸妈妈！", "孩子迷上[手机]？", "把玩的时间变成学英语的时间"),
    "words": (None, "看[图]学单词", "点一下，听标准发音"),
    "bubble": (None, "听一听，[戳泡泡]", None),
    "memory": (None, "翻一翻，[记单词]", None),
    "roleplay": (None, "[角色扮演]\n大胆开口", "打招呼、上学、看望爷爷奶奶…"),
    "stories": (None, "每晚听[故事]", "用英语听世界民间故事"),
}

# The Magic Paintbrush: no brush -> the bird -> it comes alive -> helping -> the wind.
STORY = dict(
    story="magic_paintbrush_ma_liang", region="zh", media="magic_paintbrush_ma_liang_en",
    voice="en-US-JennyNeural", lang="en", under="zh",
    header={"pill": "中国民间故事 · 英语朗读", "title": "神笔马良",
            "sub": "[The Magic Paintbrush]"},
    hook="用[英语]听\n《神笔马良》吧！",
    beats=[(0, 1, (1.0, 1.1), (0.5, 0.55)), (4, 1, (1.02, 1.12), (0.5, 0.5)),
           (5, 1, (1.0, 1.12), (0.5, 0.45)), (6, 0, (1.12, 1.0), (0.5, 0.5)),
           (12, 0, (1.0, 1.1), (0.5, 0.45))],
    outro=("世界[民间故事]\n听不完", "中国、日本、韩国、越南的故事，用英语听"),
    end="每晚一个[故事]",
)

GAMES = {
    "quiz": [
        [("图片单词测验", "孩子认识\n[多少单词]？", "听一听，看一看，选一选"),
         (None, "听一听，[选一选]", "简短小测，单词记得更牢")],
        [("还不识字？", "[看图]听音\n就能玩", "不识字的孩子有纯图片模式")],
        [("字母火车", "坐上\n[字母火车]！", "给空车厢放字母，按顺序认识 ABC"),
         (None, "每答对一题\n得一颗[星星]", None)]],
    "riddle": [[
        ("猜猜看", "[神秘单词]\n是什么？", "英文提示，点一下看中文"),
        (None, "一个一个\n选[字母]", "拼出单词，加深记忆"),
        (None, "[答对啦！]\n拼得真棒", None)]],
    "level": [[
        ("水平测试", "孩子的英语\n是[什么水平]？", "组句练习，检验当前水平"),
        (None, "选单词\n[组成句子]", "附中文翻译"),
        (None, "了解水平\n学得[刚刚好]", None)]],
    "rain": [
        [("单词雨", "单词像[下雨]\n一样掉下来！", "快速接词，训练反应力"),
         (None, "只接[拼写正确]\n的单词！", None)],
        [("掉落图片", "这次来\n[切图片]！", "看云里的单词，切对图片"),
         (None, "越快\n[连击]越高", None)]],
    "walk": [
        [("单词漫步", "一起去\n[单词漫步]", "选好伙伴和地点，出发"),
         (None, "听到名字\n[去找]它", None)],
        [("第二张地图", "从屋子\n到[院子]！", "每个地方都有新单词"),
         (None, "全部找到\n[解锁]新地方", None)]],
}

NAMES = {
    "full": "baby-says-promo-zh-16x9",
    "hook": "baby-says-short-zh-hook-9x16",
    "story": "baby-says-short-zh-story-magic-paintbrush-9x16",
    "games": {"quiz": "baby-says-short-zh-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-zh-game-guess-the-word-9x16",
              "level": "baby-says-short-zh-game-level-test-9x16",
              "rain": "baby-says-short-zh-game-word-rain-9x16",
              "walk": "baby-says-short-zh-game-word-walk-9x16"},
}
