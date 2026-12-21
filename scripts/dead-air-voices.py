# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "mlx-audio==0.6.10",
#   "mlx==0.32.5",
#   "transformers==5.27.1",
#   "numpy==2.5.5",
#   "soundfile==0.14.0",
# ]
# ///
"""Local voice direction for DEAD AIR. See docs/voices.md.

uv run scripts/voices.py dead-air [--lang ru] [--only sister window]
"""

GERMAN = (
    "German male native speaker from Hanover, Germany. Natural conversational German. "
    "Hochdeutsch, flüssig und klar, mittlere Stimmlage."
)

# Record one complete line for a character. The other lines use that
# approved synthetic performance as the voice reference, in the same
# language. Each scene still has its own script and delivery.
DESIGNS = {
    "ru": {
        "fare-voices": (501, "Пожилая актриса, бабушка. Женщина, восемьдесят лет. Старческий, чуть скрипучий, низкий голос. Спокойно и с улыбкой вспоминает молодость."),
        "cab-tamara-drone": (155, "Russian native speaker. Взрослая женщина, сорок шесть лет. Таксистка. Речь уверенная. Доверительный разговор, низкий тембр, слышна лёгкая хрипотца."),
        "roof-forty": (501, "Мужчина, сорок шесть лет. Обычный русский язык, разговорный темп. Он киномеханик, зовёт на помощь, наконец дозвонился до старого друга."),
        "air-letters": (155, "Native Russian man, sixty. Мягкий низкий мужской голос, немного с хрипотцой. Тихий разговор перед сном."),
        "asya-done": (501, "Native Russian woman, age 30. Устала после смены, делится новостями с подругой. Тихо и спокойно."),
        "lev-second": (501, "Native Russian man, age thirty. Молодой человек говорит с другом. Уверенный спокойный голос, чёткая дикция, нормальный темп."),
        "seat-flood": (501, "A mature man in his late thirties, an easy and conversational male baritone. Natural fluent speech."),
    },
    "de": {
        "fare-backstage": (501, "Ein junger Deutscher mit sportlicher, heller, leicht rauer Männerstimme. Er spricht locker und freundlich. Jemand, den man gern um Rat bittet."),
        "cab-tamara-drone": (92, "Eine deutsche Taxifahrerin aus Hamburg, Ende vierzig. Kräftige, tiefe, raue Stimme. Leise und vertraulich. Ruhiges Gespräch auf Hochdeutsch."),
        "marek-plan": (155, "Male native German speaker, about fifty, a deep workman's bass, warm, matter of fact and relaxed. Speaking German at an ordinary pace."),
        "letter-ticket": (92, "Male German native speaker in his late twenties. A friendly, optimistic tenor. Clear diction and conversational pace, quietly amused."),
        "letter-sheets": (155, "Male native German speaker from Hamburg. Deep bass, age sixty. Conversational clear German."),
        "passing-1-a": (501, "German native speaker from Germany, warm female voice of a woman of thirty, speaking clearly and naturally."),
        "metro-count": (501, "Young woman, German native speaker from Germany. Natural, a little wistful and affectionate. Clear speech in quiet conversation."),
    },
    "en": {
        "fare-voices": (92, "An elderly woman. Eighty years old. Speaking with a low, shaky, slightly creaky elderly voice. She is reminiscing with her grandson, smiling quietly. American English."),
        "dock-room": (155, "A soft-spoken fifty-nine-year-old American mother. Warm, calm and down to earth, low female chest voice, a little husky. Tender and concerned as she speaks to her son."),
        "cab-tamara-drone": (92, "A middle-aged American woman. She is a taxi driver. She has a gruff, distinctive, smoky low register voice. Quiet and trustworthy, as if speaking to an old friend."),
    },
}

# The anchors can be designed above or come from earlier recording sessions.
REFERENCE = {
    "ru": {
        "rita": "fare-voices",
        "tamara": "cab-tamara-drone",
        "projectionist": "roof-forty",
        "egor": "air-letters",
        "lev": "lev-second",
        "asya": "asya-done",
        "ruslan": "seat-flood",
    },
    "de": {
        "raf": "fare-backstage",
        "tamara": "cab-tamara-drone",
        "marek": "marek-plan",
        "pedestrian": "passing-1-a",
        "ivo": "letter-ticket",
        "vadim": "letter-sheets",
        "vera": "metro-count",
    },
    "en": {
        "rita": "fare-voices",
        "mother": "dock-room",
        "tamara": "cab-tamara-drone",
    },
}

CASTING = {
    "nika": (
        "kitchen-splice",
        "A 28-year-old woman, late night radio host. Clear, warm adult female voice with a little "
        "breath, quiet and confident. Confiding a secret to a close friend."
    ),
    "kira": (
        "glint-kira-b",
        "A woman of thirty, a professional dancer. Low alto, expressive, sometimes a trace of a smile. "
        "Thoughtful and relaxed."
    ),
    "grom": (
        "glint-grom-b",
        "A burly male welder aged 47 with a deep, gravelly bass and a warm, dry sense of humor. "
        "Speaking to a friend."
    ),
    "vega": (
        "light-vega",
        "A female mechanic in her late twenties. Bright, energetic, clear midrange female voice. "
        "Close-miked natural conversation with a close friend. A soft smile."
    ),
    "sol": (
        "tape-sol-ending-both",
        "Woman aged 32, a lighthouse keeper with a calm feminine, silky clear voice. Naturally "
        "melodic, warm and reassuring."
    ),
    "vera": (
        "metro-count",
        "Young adult woman, age 25, sweet light voice, gentle and thoughtful. Speaking to her sister. "
        "Intimate, wistful and affectionate."
    ),
    "lada": (
        "air-name",
        "A mature woman of 42, a factory worker, low and slightly hoarse. Strong, informal and honest, "
        "remembering her father."
    ),
    "maya": (
        "bus-stop-waves",
        "Woman aged 41, a theatre worker, a full expressive mid alto. Lively, with a theatrical smile, "
        "even under pressure."
    ),
    "marta": (
        "seat-taxi",
        "A woman of 35. Warm careful voice as if speaking very close to a telephone late at night. "
        "Gentle but urgent."
    ),
    "ruta": (
        "champ-ruta-win",
        "Husky female voice, a professional racing driver. Age 40. An experienced driver, reacting "
        "with quiet confidence after a race."
    ),
    "kai": (
        "champ-kai-radio",
        "A male racer age 29. A little breathless and impulsive, a quick smile. A gentle private joke "
        "over the radio."
    ),
    "zero": (
        "champ-zero-radio",
        "A champion racing driver. Adult woman. Cool and precise, low, poised and focused, even when "
        "moved."
    ),
    "taya": (
        "taya-hello",
        "A woman aged 45. A cook sharing tea with a neighbour. Comfortable, warm and confident, "
        "lightly amused."
    ),
    "marek": (
        "marek-plan",
        "A fifty-year-old male ship mechanic with a deep workman's bass, warm, matter of fact and "
        "relaxed. Speaking to a friend."
    ),
    "lina": (
        "letter-note",
        "A young adult female radio operator. Clear, lively and curious. Recalling a memory with quiet "
        "delight."
    ),
    "ivo": (
        "letter-power",
        "A man in his late twenties. A friendly, optimistic tenor, quietly amused, talking to a "
        "friend."
    ),
    "nora": (
        "letter-seat",
        "A woman aged 39 who arranges screenings. Energetic, confident, with a bright, warm smile."
    ),
    "vadim": (
        "letter-sheets",
        "A man aged 60 running the crane. Low, mature resonant bass. Friendly conversational delivery, "
        "gently amused."
    ),
    "teacher": (
        "passing-5-b",
        "An older woman, a retired teacher who still has her slight air of authority. Low female "
        "voice. Soft, dry humour."
    ),
    "kite": (
        "passing-10-b",
        "A rooftop resident in her late fifties. Confident, bright female voice, speaking to a friend."
    ),
    "fan": (
        "air-stage",
        "A young man in his twenties, an excited fan, speaking to his mother with a bright smile. "
        "Clear, light tenor."
    ),
    "pedestrian": (
        "passing-1-a",
        "A woman in her thirties walking through the market. Clear, friendly female voice, chatting "
        "with her neighbour."
    ),
    "angler": (
        "passing-4-b",
        "A middle aged fisherman with a rich male voice. Warm with a hint of salt. Speaking to a "
        "friend."
    ),
    "pianist": (
        "passing-13-b",
        "A forty-year-old pianist with a warm, cultured male baritone. Quietly amused."
    ),
    "ruslan": (
        "tape-ruslan-ending-b",
        "A mature man in his late thirties. A bus driver. An easy and conversational slightly husky "
        "male baritone, friendly and thoughtful."
    ),
    "egor": (
        "broadcast-ropes",
        "A retired dock worker. Male, sixty. Low, gravelly but gentle voice. Tired from a night shift. "
        "Dry humor."
    ),
    "asya": (
        "asya-done",
        "A woman in her early thirties. An electrician. Tired after a shift, telling a friend "
        "something in a calm, thoughtful voice."
    ),
    "lev": (
        "lev-second",
        "Male, age 26. A clinic courier. Quick, sociable, loyal. An easy and cheerful light tenor, "
        "quietly upbeat."
    ),
    "tamara": (
        "cab-tamara-drone",
        "A middle-aged female taxi driver with a warm, rich contralto, speaking softly on her radio, very close "
        "to the microphone."
    ),
    "raf": (
        "fare-backstage",
        "A young male dispatcher at a fish stall. Age 26. Clear bright tenor, light and talkative, with a "
        "nervous smile."
    ),
    "yun": (
        "cab-yun-drone",
        "A thirty-year-old woman driving the night shift. Clear slightly husky midrange, unhurried and gently "
        "curious."
    ),
    "stevedore": (
        "fare-seventh",
        "An elderly man about to retire after decades at the harbor. Deep weathered bass. Slow, wry, observant."
    ),
    "medic": (
        "fare-knock",
        "A 29-year-old woman. The town surgeon. Bright, clear, fresh, a little out of breath. Talking to a "
        "friend."
    ),
    "rita": (
        "fare-voices",
        "A woman aged seventy, a retired actress. Mature low contralto, lived-in and slightly raspy, friendly "
        "and unhurried. A poignant little laugh."
    ),
    "warden": (
        "pier-keep",
        "Male in his late fifties, deep grainy bass, guarded yet warm. Saying his last words to an old friend."
    ),
    "mother": (
        "dock-room",
        "A kindly 58-year-old woman with a clear, mellow, slightly husky contralto. Confident, measured and "
        "warm."
    ),
    "projectionist": (
        "roof-forty",
        "A middle-aged male cinema technician, solid smoky baritone, calling over a crowd. Clear and direct."
    ),
    "dispatch": (
        "air-order",
        "A cold military dispatcher. Middle aged. Low even voice, clipped, authoritative. Announcing an "
        "emergency order without emotion."
    ),
}

# Selected voice designs by language. The actor description stays the same.
AUDITIONS = {
    "ru": {
        501: "grom lada marta taya vadim teacher fan angler pianist raf",
        92: "nika kira sol vera kai lina nora kite pedestrian yun",
        155: "vega maya ruta marek ivo zero stevedore medic warden mother dispatch",
    },
    "de": {
        501: "nika sol ruslan maya ruta kai lev taya teacher fan angler yun medic mother dispatch",
        92: "marta zero asya nora kite pianist rita warden",
        155: "kira grom vega lada egor lina stevedore projectionist",
    },
    "en": {
        501: "nika vega vera maya egor marta kai taya lina ivo vadim teacher kite angler pianist raf stevedore medic warden",
        889: "projectionist",
        92: "grom sol ruslan zero lev marek fan yun",
        155: "kira lada ruta asya nora pedestrian dispatch",
    },
}

def principal_voices(lang):
    prefix, suffix = {
        "ru": ("Russian native speaker. ", " Естественный разговор на русском языке, спокойно, негромко. Чёткая речь, нормальный темп."),
        "de": ("Native German speaker from Germany. ", " Natürliches Gespräch auf Hochdeutsch, flüssig und ruhig, in normalem Tempo."),
        "en": ("Native American English speaker. ", " Natural, fluent and relaxed conversation at a normal pace."),
    }[lang]
    designs = DESIGNS[lang].copy()
    references = REFERENCE[lang].copy()
    for seed, names in AUDITIONS[lang].items():
        for role in names.split():
            key, description = CASTING[role]
            designs[key] = (seed, prefix + description + suffix)
            references[role] = key
    return designs, references


NARRATOR = {"ru": "visit-voices", "de": "map-mouse", "en": "visit-mat"}


# Using a longer narration as a reference keeps short, adjacent units in
# the same voice, including the letters of a multiplayer room code.
READING = {"ru": "journal-phone", "de": "probe-ticket", "en": "probe-zero"}


def is_unit(key):
    return key.startswith(("number-", "unit-", "clock-")) or (key.startswith("letter-") and len(key) == 8)


# Escalating danger at the bus stop and the first call from the barge.
# For each performance: reference by the same actor, seed, temperature.
OPENING = {
    "ru": {
        "sister": ("convoy-bank", 177, 0.88),
        "flood": ("dock-call", 83, 0.78),
        "lost": ("pier-warn", 137, 0.92),
        "morning": ("kitchen-splice", 337, 0.73),
        "cue-line": ("metro-count", 177, 0.88),
    },
    "de": {
        "sister": ("meet-nika-hurt-b", 177, 0.88),
        "flood": ("open-road", 337, 0.73),
        "lost": ("convoy-lock", 137, 0.92),
    },
    "en": {
        "sister": ("nika-answer", 337, 0.73),
        "flood": ("mix-ruslan-ready", 83, 0.78),
        "lost": ("nika-answer", 83, 0.91),
    },
}


# Short answers benefit from matching another scene by the same actor,
# particularly when different passengers share the same question.
CONVERSATIONS = {
    "ru": {
        "cut-nika": ("archive-1", 24),
        "air-mug": ("archive-1", 155),
        "cab-yun-barge": ("cab-yun-call", 24),
    },
    "en": {
        "glint-kira-b-call": ("pit-light", 24),
        "walk-kira-wait": ("pit-light", 501),
        "run-sack": ("pit-light", 92),
        "door-diner": ("pit-light", 24),
        "fm-call-5": ("pit-light", 24),
        "fm-call-22": ("pit-light", 92),
        "mix-kira-ready": ("pit-light", 92),
        "cut-kira": ("pit-light", 24),
        "cut-vega": ("seat-choir", 24),
        "mix-vega-ready": ("seat-choir", 92),
        "seat-father": ("seat-choir", 501),
        "fm-call-23": ("seat-choir", 92),
        "why-vega": ("seat-choir", 24),
        "taya-second": ("taya-story", 24),
    },
}

# Alternate performances keep the same reference voice.
ALTERNATES = {
    "ru": {
        24: "number-3 slot-escort tape-vega-cut-b map-surge photo-dimensions coach-hurt booth-pulse high-ivo",
        31: "visit-hinges",
        501: (
            "champ-zero-loss air-silence handset-spoon marek-hello marek-first fm-call-1 task-dock "
            "replay-exit city-air name-kira place-station tape-nika-cut-a language seat-lamps"
        ),
        92: (
            "number-4 number-200 archive-2 works fm-friendly-22 champ-ruta-loss champ-zero-win champ-zero-trick cat-message metro-light "
            "pit-choir pit-beam letter-seat mug-rest kitchen-lamp glint-vega-b work-tea "
            "punch-mice punch-six help-vega tape-ruslan-ending-a tape-kira-ending-a "
            "glint-sol-b glint-sol-b-call pit-light seat-ferry seat-moustache title lead-egor "
            "champ-you replay-play menu-online"
        ),
    },
    "de": {
        92: (
            "duet-kira berth-home mug-rest air-letters kitchen-buoy harbour-flash fm-cell "
            "bus-stop-float seat-hand kitchen-sugar glint-kira-a tape-grom-friend task-dock replay-cockpit control-cockpit "
            "cat-fare player-1 player-2 player-3 player-4 player-6 player-7"
        ),
        501: (
            "kitchen-paper token-route harbour-lights asya-second tape-kira-friend champ-launch after-run radio-928 "
            "map-wind player-5 player-8"
        ),
    },
    "en": {
        24: "visit-step champ-kai map-group lounge-stop city-follow map-journal cat-cup near-score-4-4",
        92: (
            "seat-faces fm-call-18 meet-grom-incoming tape-grom-ending-both "
            "map-sluice yard-l champ-stock slot-base mix-step-6 photo-aperture"
        ),
        501: "meet-grom-pause champ-you bus-stop-lada language",
    },
}


def announcements(rows, cast, lang, name):
    """Song titles in their original language, and the voice of the navigator."""
    for key, row in rows.items():
        song = key.startswith("song-")
        if row["speaker"] != "guide" or not song and key != NARRATOR[lang]:
            continue
        text = row[lang]
        if lang == "de" and not song:
            yield [key], {
                "texts": [text], "voices": ["dylan"], "prompts": [GERMAN],
                "seed": 155, "temperature": 0.53, "top_k": 30, "max_tokens": max(220, len(text) * 3),
            }, {key: {}}
            continue

        text = text.strip()
        if text[-1] not in '.?!…”»':
            text += '.'
        spoken = "English" if song else name
        prompt = f"Native {spoken} speaker, friendly adult man in his thirties. Natural conversational pace."
        if row.get("direction"):
            prompt += " " + row["direction"]
        yield [key], {
            "texts": [text], "voices": [cast["guide"]["voice"]], "prompts": [prompt],
            "pronounce_as": "en" if song else lang,
            "seed": 92, "temperature": 0.51, "top_k": 32, "max_tokens": min(410, 65 + len(text) * 2),
        }, {key: {"pause": 205}}


def sessions(rows, cast, lang, name):
    yield from announcements(rows, cast, lang, name)
    # The three surviving field tapes are one-off voices with tape-specific direction.
    for key in ("fare-echo-lock", "fare-echo-dock", "fare-echo-chorus"):
        row = rows[key]
        actor = cast[row["speaker"]]
        text = row[lang].strip('«»„“”').replace('».', '.').replace('42', 'zweiundvierzig')
        yield [key], {
            "texts": [text], "voices": None,
            "prompts": [f"Native {name} speaker. {actor['description']} {row['direction']} Natural, fluent pace."],
            "seed": 42, "temperature": 0.58, "top_k": 34, "max_tokens": 195,
        }, {key: {"pause": 260}}

    designed, anchors = principal_voices(lang)
    anchors["guide"] = NARRATOR[lang]
    alternatives = {k: seed for seed, group in ALTERNATES[lang].items() for k in group.split()}
    conversations = CONVERSATIONS.get(lang, {})
    for key, (seed, prompt) in designed.items():
        yield [key], {
            "texts": [rows[key][lang]], "voices": None, "prompts": [prompt],
            "seed": seed, "temperature": 0.53, "top_k": 30, "max_tokens": 260,
        }, {key: {"pause": 230}}
    for key, row in rows.items():
        anchor = anchors.get(row["speaker"])
        if not anchor or key == anchor or key.startswith("song-"):
            continue
        text = row[lang]
        pause = 205
        seed = alternatives.get(key, 155)
        temperature = 0.58 if lang == "ru" and key == "works" else 0.49
        top_k, penalty = 32, 1.05
        if key in OPENING[lang]:
            anchor, seed, temperature = OPENING[lang][key]
            top_k, penalty, pause = 48, 1.065, 185
        elif key in conversations:
            anchor, seed = conversations[key]
        elif row["speaker"] == "guide" and is_unit(key):
            anchor, pause = READING[lang], 140
        elif lang == "de" and row["speaker"] == "guide" and key != READING[lang]:
            # The longer ticket read keeps the same German timbre on
            # one-word labels as on full instructions and frequencies.
            anchor = READING[lang]
        yield [key], {
            "texts": [text], "voices": None, "prompts": [], "reference": anchor,
            "seed": seed, "temperature": temperature, "top_k": top_k, "repetition_penalty": penalty,
            "max_tokens": max(120, len(text) * 2),
        }, {key: {"pause": pause}}


if __name__ == "__main__":
    from voices import main

    main("dead-air", sessions)
