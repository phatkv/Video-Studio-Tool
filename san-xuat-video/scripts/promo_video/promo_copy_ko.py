"""Korean promo copy: a Korean parent, the child learns English.

Lines follow scripts/store-marketing/slides-copy.json (ko-KR) wherever one
fits; game and mode names are the app's own (app_ko.arb: 그림과 단어 퀴즈,
낱말 맞히기, 레벨 테스트, 워드 레인, 단어 산책). The ko site tour shares vi's
clock. Hangul wraps at spaces like Latin text.
"""
LANG = "ko"
TOUR_LANG = "ko"  # build/site_tours_raw/ko.mp4: same clock as vi
FOLDER = "promo-ko"
CTA = 'App Store · Google Play에서 무료 다운로드'
CHIPS = ['계정 필요 없음', '연령별 4단계', '5개 언어']
END = '매일 [놀이]로 영어 말하기'

TOUR = dict(home=(0.0, 4.8, 1.4), grid=(6.0, 7.5), cards=(10.1, 15.4, 1.6),
            roleplay=(21.0, 26.6, 1.6), reflex=(30.4, 38.2, 2.0), reflex_hit=37.3,
            games=(40.5, 41.5), story=(47.9, 50.6), story2=(50.9, 53.9))
CARD_VOICES = True
ROLEPLAY_STILL, PARENTS_STILL = "06-roleplay.png", "10-statistics.png"
STORY_CARDS = [('ko', 'heungbu_nolbu', 6), ('ja', 'momotaro', 4)]

FULL = {
    "hook": ("이런 모습, 익숙하신가요?", "스마트폰만 보고 있나요…\n아니면 [놀면서 배우나요]?",
             "스마트폰 시간을 영어 시간으로"),
    "intro": ("Baby Says를 소개합니다", "즐겁게 배우는 [영어]", "예쁜 그림, 원어민 발음, 아이가 좋아하는 게임"),
    "words": ("단어", "[그림]으로 배우는\n새 단어", "일상 주제 23가지, 누르면 소리가 나와요"),
    "roleplay": ("대화", "[역할 놀이]로\n자신 있게", "인사, 학교, 할머니 댁 방문 등 39가지 장면"),
    "reflex": ("순발력", "말하기 [순발력]\n훈련", "보고, 말하고, 오래 기억해요"),
    "games": ("게임", "[놀면서] 배워요", "색칠, 비눗방울, 카드 뒤집기, 워드 레인…"),
    "stories": ("동화", "매일 밤 [동화] 한 편", "베트남, 일본, 한국, 중국 등 여러 나라의 옛이야기"),
    "parents": ("부모님께", "아이의 [성장]을\n한눈에", "연속 학습일, 학습 시간, 배운 단어"),
}
HOOK = {
    "open": ("엄마 아빠!", "스마트폰에\n[푹] 빠졌나요?", "노는 시간을 영어 시간으로"),
    "words": (None, "[그림]으로 배우는\n새 단어", "누르면 원어민 발음이 나와요"),
    "bubble": (None, "듣고, [비눗방울 톡]", None),
    "memory": (None, "뒤집고, [기억해요]", None),
    "roleplay": (None, "[역할 놀이]로\n자신 있게", "인사, 학교, 할머니 댁…"),
    "stories": (None, "매일 밤 [동화] 한 편", "세계의 옛이야기를 영어로"),
}

# Heungbu and Nolbu: the swallow -> the seed -> gold -> Nolbu's mud -> forgiveness.
STORY = dict(
    story="heungbu_nolbu", region="ko", media="heungbu_nolbu_en", voice="en-US-JennyNeural",
    lang="en", under="ko",
    header={"pill": "한국 전래동화 · 영어로 읽어 주기", "title": "흥부와 놀부",
            "sub": "[Heungbu and Nolbu]"},
    hook="흥부와 놀부를\n[영어]로 들어 볼까요?",
    beats=[(4, 0, (1.0, 1.1), (0.5, 0.55)), (5, 0, (1.02, 1.12), (0.5, 0.5)),
           (6, 1, (1.0, 1.12), (0.5, 0.45)), (11, 0, (1.12, 1.0), (0.5, 0.5)),
           (12, 1, (1.0, 1.1), (0.5, 0.45))],
    outro=("세계의 [옛이야기]가\n가득", "한국, 일본, 베트남, 중국의 옛이야기를 영어로"),
    end="매일 밤 [동화] 한 편",
)

GAMES = {
    "quiz": [
        [("그림과 단어 퀴즈", "우리 아이,\n[몇 단어] 알까요?", "듣고, 보고, 골라요"),
         (None, "듣고 [골라요]", "짧은 퀴즈로 단어가 쏙쏙")],
        [("아직 글을 못 읽어도", "[그림만 보고]\n들으면 OK", "글을 모르는 아이를 위한 그림 모드")],
        [("글자 기차", "[글자 기차]를\n타요!", "빈 칸에 글자를 넣어 ABC 순서대로"),
         (None, "맞힐 때마다\n[별]을 받아요", None)]],
    "riddle": [[
        ("낱말 맞히기", "[수수께끼 단어]는\n뭘까요?", "영어 힌트, 누르면 한국어 번역"),
        (None, "[글자]를\n하나씩 골라요", "철자를 맞히며 단어를 기억해요"),
        (None, "[정답!]\n철자도 완벽해요", None)]],
    "level": [[
        ("레벨 테스트", "우리 아이\n[레벨]은?", "문장을 완성하며 실력을 확인해요"),
        (None, "단어를 골라\n[문장 완성]", "한국어 번역 제공"),
        (None, "레벨을 알면\n[딱 맞게] 배워요", None)]],
    "rain": [
        [("워드 레인", "단어가\n[비]처럼 내려요!", "빠르게 잡으며 순발력을 길러요"),
         (None, "[맞는 철자]만\n잡아요!", None)],
        [("그림이 떨어지는 모드", "이번엔\n[그림 베기]!", "구름 속 단어를 보고 맞는 그림을 베요"),
         (None, "빠를수록\n[콤보] 업!", None)]],
    "walk": [
        [("단어 산책", "함께\n[단어 산책] 가요", "캐릭터와 장소를 골라 출발"),
         (None, "이름을 듣고\n[찾으러] 가요", None)],
        [("두 번째 지도", "집에서\n[마당]으로!", "장소마다 다른 단어"),
         (None, "다 찾으면\n[새 장소]가 열려요", None)]],
}

NAMES = {
    "full": "baby-says-promo-ko-16x9",
    "hook": "baby-says-short-ko-hook-9x16",
    "story": "baby-says-short-ko-story-heungbu-nolbu-9x16",
    "games": {"quiz": "baby-says-short-ko-game-picture-word-quiz-9x16",
              "riddle": "baby-says-short-ko-game-guess-the-word-9x16",
              "level": "baby-says-short-ko-game-level-test-9x16",
              "rain": "baby-says-short-ko-game-word-rain-9x16",
              "walk": "baby-says-short-ko-game-word-walk-9x16"},
}
