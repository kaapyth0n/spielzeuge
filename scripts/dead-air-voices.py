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
"""Keep the original DEAD AIR takes for the shared local voice renderer.

uv run scripts/dead-air-voices.py [--lang ru] [--only sister window]
uv run scripts/voices.py dead-air [--lang ru] [--only sister window]
"""

DIRECTION = {
    "ticket": "Call the last bus of the night, then turn to your friend with a curious question.",
    "vega": "Answering a radio call over a motorcycle engine.",
    "kira": "A friendly voice, telling a stranger to stay with you.",
    "ruslan": "Trying to calm someone who is in trouble.",
    "sister": "A little out of breath, asking a friend to wait for your sister. Smile as you spot her.",
    "window": "With a quiet smile, talking to your sister on the phone.",
    "flood": "Shout a short, urgent warning to the crowd. You are in danger. Loud and fast!",
    "lost": "First confusion, then a desperate, frightened shout to save your sister.",
    "morning": "Soft, intimate, a little haunted. Hardly believing her own words.",
    "tune": "Confident yet inviting. Give a clear radio frequency.",
    "voice": "Amazed and hopeful, then asking your listener to listen closely.",
    "works": "Struggling to stay calm, tired, breathless, a little hopeful.",
    "rescue": "Brief, urgent, practical instructions to a trusted friend.",
    "studio": "Quiet determination. You need to discover the truth.",
    "check": "Brief and direct into a studio microphone, waiting for a response.",
    "knock": "Carefully listening, then puzzled by an unfamiliar knock.",
    "gate": "Clear instructions to a friend, then quiet concern about the third knock.",
    "windowroom": "In a hushed tone, repeating a remembered voice to a close friend.",
    "bus": "Grave but reassuring. Promising to get everyone home.",
    "studio-door": "Speaking to one trusted person. Confide a mystery, then a plan of action.",
}
NUMBERS = {"ru": "двадцать пять", "de": "fünfundzwanzig", "en": "twenty-five"}


# The seed belongs to a whole recording session. Keep the same neighbours
# even when exporting a single line, so sampling draws remain reproducible.
SESSIONS = (
    "ticket sister window flood",
    "lost morning tune voice",
    "works rescue studio check",
    "knock gate windowroom bus",
)
ALT = {
    "ru": "ticket sister lost morning works rescue studio bus",
    "de": "tune voice knock",
    "en": "morning rescue",
}
PRIVATE = {
    "ru": "check windowroom gate studio-door",
    "de": "lost morning rescue studio studio-door",
    "en": "tune voice works studio-door",
}
DESIGN = {
    "window": "A spirited 25-year-old woman with an airy, sweet voice and a sunny, intimate smile asking her sister a small favour. Expressive and gentle.",
    "kira": "An elegant woman in her early thirties with a calm, self-possessed, slightly raspy low voice. Wry smile. Serene warmth in her voice.",
    "vega": "A 27-year-old woman with a confident athletic, slightly husky bright voice. Speaking briskly over the phone in a busy street.",
    "tune": "An adult woman hosting late night radio. Clear midrange, relaxed and engaging. She speaks quickly and warmly to a friend.",
    "ruslan": "A low resonant male voice, aged 36, a friendly capable bus driver. Natural inflections, confident and reassuring.",
}

# The crossing tapes use the same cast as the bus. Keep the studio
# neighbours and seeds fixed so re-rendering a single take is deterministic.
CROSSINGS = (
    (241, "in-brawl in-duel in-fly in-jump"),
    (155, "in-surge door-studio door-cinema down-metro"),
    (342, "bus-home all-home live-air dispatch"),
    (507, "meet-night new-day out-ring out-sky out-help"),
    (42, "in-drive in-top in-side in-run"),
    (71, "door-garage door-diner start-job out-road"),
    (702, "cat-tape first-call return-pier open-road"),
    (42, "lift-wing"),
    (342, "after-brawl after-side after-jump after-top after-fly"),
    (42, "after-duel after-run after-drive"),
    (42, "archive-2 archive-4 archive-6 archive-7"),
    (342, "archive-1 archive-3 archive-5 archive-8"),
    (155, "archive-9 archive-live archive-drain archive-home"),
    (342, "cue-glass cue-lada cue-tape cue-count"),
    (155, "cue-last seat-two"),
    (342, "lada-gate lada-lead lada-halt lada-go"),
    (155, "nika-answer"),
    (155, "reel-label reel-match reel-flip reel-tune"),
    (42, "tune-1 tune-2 tune-3"),
)
CLOSE_MIC = {
    "ru": {
        42: "in-jump dispatch open-road out-ring live-air after-jump after-brawl",
        448: "in-duel in-surge out-sky new-day down-metro door-cinema",
    },
    "de": {448: "after-jump after-brawl in-surge down-metro in-jump out-road in-side in-drive door-garage meet-night lift-wing"},
    "en": {448: "after-drive down-metro new-day in-drive in-side bus-home out-ring door-garage"},
}


def project(lang):
    """Yield the chosen take of each line and the casting needed for its seed."""
    solo = set(PRIVATE[lang].split())
    alternate = set(ALT[lang].split())
    for i, ids in enumerate(SESSIONS):
        group = ids.split()
        pickups = set(group) - {"window", "gate"} - solo
        yield "main", 899 + i * 4, group, pickups - alternate
        yield "alternate", 789 + i * 4, group, pickups & alternate
    for key in PRIVATE[lang].split():
        yield "private", 448, [key], {key}
    if lang == "de":
        yield "main", 247, ["gate", "studio-door"], {"gate"}
    if lang == "en":
        yield "main", 574, ["gate", "studio-door"], {"gate"}
    ru = lang == "ru"
    yield "main", 1913, ["vega", "kira", "ruslan"], {"ruslan"} if ru else {"vega"}
    if not ru:
        yield "main", 47, ["window", "vega", "kira", "ruslan"], {"ruslan"}
    cast = ["window", "kira", "vega", "tune" if ru else "ruslan"]
    yield "design", 42, cast, {"window", "kira", "vega"} if ru else {"kira"}
    if not ru:
        yield "design", 71, cast, {"window"}


def mix_settings(row, lang):
    slow = row["id"] == "studio-door" and lang == "de"
    pause = 300 if row["id"] in {"lost", "flood", "rescue", "sister"} else 370
    effects = []
    if row["speaker"] == "lada":
        effects = ["asetrate=22100", "aresample=24000", "atempo=1.145"]
    if slow:
        effects.append("atempo=1.13")
    return {
        "pause": 230 if slow else pause,
        "effects": effects,
        "floor": 0.031 if row["id"] in {"kira", "ruslan", "bus", "gate"} else 0.012,
    }


def legacy_sessions(rows, cast, lang, name):
    """Return original batch order, sampling options and mastering per selected line."""
    direct = {
        "ru": "Естественный разговор на русском языке без акцента. Спокойно и негромко, как в кино.",
        "de": "Natürliches Hochdeutsch, leise und entspannt, normales Sprechtempo. Wie ein Gespräch unter Freunden.",
        "en": "Natural American English. Speak conversationally and quietly, like a close friend.",
    }
    for kind, seed, ids, takes in project(lang):
        if not takes:
            continue
        actors = [cast[rows[key]["speaker"]] for key in ids]
        # The original group included a scratch read by Nika. Only Ruslan's
        # separate gate take is exported, alongside the original neighbours.
        if "knock" in ids and "gate" in ids:
            actors[ids.index("gate")] = cast["nika"]
        voices = [actor["voice"] for actor in actors]
        texts = [rows[key][lang].replace("25", NUMBERS[lang]) for key in ids]
        if kind == "design":
            voices = None
            prompts = [
                f"A native speaker of {name}. {DESIGN[key]} Conversational pace, studio quality audio."
                for key in ids
            ]
            sampling = {"temperature": 0.71, "top_k": 32, "max_tokens": 160}
        elif kind == "private":
            prompts = [
                "Shout urgently, quick and alarmed."
                if ids[0] == "lost"
                else f"Speak naturally in native {name}, conversationally, with a warm low tone. Normal speed."
            ]
            sampling = {"temperature": 0.64, "top_k": 34, "max_tokens": 242}
        elif kind == "alternate":
            prompts = [direct[lang]] * len(ids)
            sampling = {"temperature": 0.55, "top_k": 35, "max_tokens": 252}
        else:
            prompts = [
                f"Native {name} speaker. {actor['description']} {DIRECTION[key]}"
                for key, actor in zip(ids, actors)
            ]
            sampling = {"temperature": 0.69, "top_k": 35, "max_tokens": 252}
        yield (
            ids,
            dict(texts=texts, voices=voices, prompts=prompts, seed=seed, **sampling),
            {key: mix_settings(rows[key], lang) for key in takes},
        )

    # Vera's window voice and Kira's first call carry through to the
    # reunion. A session includes the neighbouring voices for its seed.
    window = ["glass", "why-kira", "why-vega", "tide" if lang == "ru" else "why-ruslan"]
    bridge = ["cue-line", "cue-phone", "seat-far", "seat-near"]
    designs = {"vera": "window", "nika": "tune"}
    window_count = {"ru": 3, "de": 2, "en": 1}[lang]
    for ids, selected in ((window, window[:window_count]), (bridge, bridge)):
        roles = [rows[key]["speaker"] for key in ids]
        prompts = [
            f"A native speaker of {name}. {DESIGN[designs.get(role, role)]} {rows[key]['direction']}"
            for key, role in zip(ids, roles)
        ]
        export = {key: {"pause": 305} for key in selected}
        if lang == "de" and "cue-phone" in export:
            export["cue-phone"].update(floor=0.052, effects=["asetrate=25200", "aresample=24000", "atempo=1.09"])
        yield (
            ids,
            {
                "texts": [rows[key][lang] for key in ids],
                "voices": None,
                "prompts": prompts,
                "seed": 42,
                "temperature": 0.71,
                "top_k": 32,
                "max_tokens": 170,
            },
            export,
        )

    if lang == "en":
        # Match the lower, unhurried register of Kira's first radio call.
        ids = ["glass", "why-kira", "why-vega", "tide"]
        yield (
            ids,
            {
                "texts": [rows[key][lang] for key in ids],
                "voices": None,
                "prompts": [
                    f"A native speaker of {name}. {DESIGN[role]} Conversational pace, studio quality audio."
                    for role in ["window", "kira", "vega", "tune"]
                ],
                "seed": 71,
                "temperature": 0.64,
                "top_k": 34,
                "max_tokens": 200,
            },
            {"why-kira": {"pause": 265}},
        )

    # Brisk radio pickups to keep the driver in time and to give Lada's
    # longer German call enough room for the last word.
    pickups = set()
    for seed, group, keep in (
        (
            448,
            "archive-3 why-ruslan archive-1 archive-5",
            {"de": "archive-3 why-ruslan archive-1 archive-5", "en": "archive-3"},
        ),
        (42, "archive-2 archive-7 cue-lada", {"de": "cue-lada"}),
    ):
        if lang not in keep:
            continue
        ids = group.split()
        pickups.update(keep[lang].split())
        actors = [cast[rows[key]["speaker"]] for key in ids]
        yield (
            ids,
            {
                "texts": [rows[key][lang] for key in ids],
                "voices": [actor["voice"] for actor in actors],
                "prompts": [
                    f"Native {name} speaker. {actor['description']} Speak briskly, naturally, without long pauses."
                    for actor in actors
                ],
                "seed": seed,
                "temperature": 0.64,
                "top_k": 34,
                "max_tokens": 200,
            },
            {key: mix_settings(rows[key], lang) | {"pause": 265} for key in keep[lang].split()},
        )

    single = {
        "ru": {"lada-gate": 71, "lada-lead": 448, "lada-halt": 71, "lada-go": 71},
        "en": {"lada-gate": 448, "lada-lead": 448},
        "de": {},
    }[lang]
    pickups.update(single)
    for key, seed in single.items():
        row = rows[key]
        yield (
            [key],
            {
                "texts": [row[lang]],
                "voices": [cast["lada"]["voice"]],
                "prompts": [direct[lang] if seed == 448 else "Speak naturally in native Russian, conversationally, with a warm low tone. Normal speed."],
                "seed": seed,
                "temperature": 0.60,
                "top_k": 30,
                "max_tokens": 142,
            },
            {key: mix_settings(row, lang)},
        )

    close = {key: seed for seed, group in CLOSE_MIC[lang].items() for key in group.split()}
    for seed, group in CROSSINGS:
        ids = group.split()
        export = {key: {"pause": 265} for key in ids if key not in close and key not in pickups}
        if "archive-3" in export:
            export["archive-3"].update(floor=0.04, effects=["atempo=1.12"])
        for key in export:
            if rows[key]["speaker"] == "lada":
                export[key] = mix_settings(rows[key], lang)
        if not export:
            continue
        parts = [rows[key] for key in ids]
        texts = [row[lang] for row in parts]
        if lang == "ru" and "archive-2" in ids:
            # Give the Russian model a vowel stress hint. Captions keep normal case.
            seed = 71
            texts[ids.index("archive-2")] = texts[ids.index("archive-2")].replace("депо", "депО")
            texts[ids.index("archive-7")] = texts[ids.index("archive-7")].replace("места у", "местА у")
        roles = [row["speaker"] for row in parts]
        design = lang == "ru" and all(role in DESIGN for role in roles)
        prompts = [
            f"Native {name} speaker. {DESIGN[role] if design else cast[role]['description']} {row['direction']}"
            for role, row in zip(roles, parts)
        ]
        yield (
            ids,
            {
                "texts": texts,
                "voices": None if design else [cast[role]["voice"] for role in roles],
                "prompts": prompts,
                "seed": seed,
                "temperature": 0.65,
                "top_k": 34,
                "max_tokens": 218 if group.startswith(("archive-", "tune-")) else 125,
            },
            export,
        )
    for key, seed in close.items():
        row = rows[key]
        yield (
            [key],
            {
                "texts": [row[lang]],
                "voices": [cast[row["speaker"]]["voice"]],
                "prompts": [f"Speak naturally in native {name}, conversationally, with a warm low tone. Normal speed."],
                "seed": seed,
                "temperature": 0.64,
                "top_k": 34,
                "max_tokens": 125,
            },
            {key: {"pause": 265}},
        )

    # The short racing notes are heard over the engine. Keep one
    # speaker and favour the takes with a quick, intelligible onset.
    pickups = {
        "en": {"vega-catch": 71, "vega-jump-right": 92, "vega-jump-left": 92, "vega-room": 71},
        "de": {"vega-rail": 71, "vega-follow": 92},
        "ru": {"vega-catch": 71, "vega-sprint": 71, "vega-rail": 71},
    }[lang]
    # Vega in the replay booth. Preserve her Russian VoiceDesign and
    # the original CustomVoice actor in the other two languages.
    for seed, group in (
        (42, "vega-catch vega-exit vega-rail"),
        (71, "vega-follow vega-jump vega-heat"),
        (1913, "vega-sprint vega-start vega-room"),
        (42, "vega-gate-left vega-water-left vega-jump-left"),
        (71, "vega-gate-right vega-water-right vega-jump-right"),
    ):
        ids = group.split()
        design = lang == "ru"
        description = DESIGN["vega"] if design else "A composed and encouraging racing coach aged 27. Speak at a natural pace."
        yield (
            ids,
            {
                "texts": [rows[key][lang] for key in ids],
                "voices": None if design else [cast["vega"]["voice"]] * len(ids),
                "prompts": [f"Native {name} speaker. {description} {rows[key]['direction']}" for key in ids],
                "seed": seed,
                "temperature": 0.62,
                "top_k": 34,
                "max_tokens": 122,
            },
            {key: {"pause": 230} for key in ids if key not in pickups},
        )
    for key, seed in pickups.items():
        design = lang == "ru"
        description = DESIGN["vega"] if design else "A confident female racing coach, age 27."
        yield (
            [key],
            {
                "texts": [rows[key][lang]],
                "voices": None if design else [cast["vega"]["voice"]],
                "prompts": [f"Native {name} speaker. {description} Calm, clear instructions. Speak at a natural pace."],
                "seed": seed,
                "temperature": 0.58,
                "top_k": 32,
                "max_tokens": 114,
            },
            {key: {"pause": 230}},
        )


    # Individual pickups include the messages left after each choice.
    visits = "go here echo a b wait follow mail post"
    parts = {
        "ru": {
            "vega": "echo follow", "ruslan": "echo follow", "nika": "follow",
            "grom": visits, "sol": visits,
        },
        "de": {
            "vega": "go echo a b follow", "ruslan": visits, "sol": visits,
            "nika": "go echo a wait",
        },
        "en": {
            "vega": "go echo a wait follow", "ruslan": "go a wait follow",
            "sol": "follow", "grom": "follow", "nika": "here echo",
        },
    }[lang]
    walk_pickups = {
        f"walk-{role}-{word}"
        for role in ("vega", "ruslan", "kira", "sol", "grom", "nika")
        for word in (parts.get(role, "") + " mail post").split()
    }
    second_pass = {
        "de": {f"walk-ruslan-{word}" for word in visits.split()},
        "ru": {"walk-vega-echo", "walk-grom-go", "walk-grom-here", "walk-grom-b",
               "walk-vega-mail", "walk-vega-post", "walk-grom-mail", "walk-grom-post"},
        "en": {"walk-ruslan-a"},
    }[lang]
    for key in sorted(walk_pickups):
        part = rows[key]
        role = part["speaker"]
        design = role == "sol" or lang == "ru"
        voice = {"nika": "tune"}.get(role, role)
        description = DESIGN.get(voice, cast[role]["description"])
        if role == "sol":
            description = "A 32-year-old woman, a lighthouse keeper with a calm feminine, silky clear voice. Naturally melodic."
        elif role == "grom":
            description = "A middle-aged man with a deep husky bass voice. Speaking with gentle authority and warmth."
        elif not design:
            description = "Normal speed. Conversational."
        if key in second_pass:
            design = lang != "en"
            if role == "ruslan":
                description = "A mature man in his late thirties, an easy and conversational male baritone. Natural fluent speech."
            elif role == "vega":
                description = "A mature woman aged 30. Athletic, deep and slightly husky voice. Clear confident and warm."
            else:
                description = "Deep masculine voice of a Russian man aged 47. Low, gravelly, kind, confident man speaking clearly."
        yield (
            [key],
            {
                "texts": [part[lang]],
                "voices": None if design else [cast[role]["voice"]],
                "prompts": [f"Native {name} speaker. {description} Fluent, natural pace, clear words."],
                "seed": 42 if key == "walk-vega-mail" and lang == "ru" else 501 if key in second_pass else 92,
                "temperature": 0.56,
                "top_k": 32,
                "max_tokens": 165,
            },
            {key: {"pause": 250}},
        )

    # At the six lookouts. Sol has her own design in all three languages.
    # Keep the other voices from the bus and crossing sessions.
    for role in ("vega", "ruslan", "kira", "sol", "grom", "nika"):
        voice = {"nika": "tune"}.get(role, role)
        design = role == "sol" or (lang == "ru" and voice in DESIGN)
        description = DESIGN.get(voice, cast[role]["description"]) if design else cast[role]["description"]
        for seed, keys in ((71, "go echo"), (241, "here"), (42, "a b"), (155, "wait follow")):
            ids = [f"walk-{role}-{key}" for key in keys.split()]
            yield (
                ids,
                {
                    "texts": [rows[k][lang] for k in ids],
                    "voices": None if design else [cast[role]["voice"]] * len(ids),
                    "prompts": [f"Native {name} speaker. {description} {rows[k]['direction']}" for k in ids],
                    "seed": seed,
                    "temperature": 0.61,
                    "top_k": 34,
                    "max_tokens": 185,
                },
                {k: {"pause": 270} for k in ids if k not in walk_pickups},
            )

    # Singles for port jobs, vehicles, witnesses and conversations.
    # One take per session keeps pickup seeds independent.
    for key, part in rows.items():
        if key == "meet-night" or not key.startswith(("roof-", "cab-", "convoy-", "fare-", "run-", "meet-", "dock-")):
            continue
        role = part["speaker"]
        actor = cast[role]
        voice = "tune" if role == "nika" else role
        design = (role in {"stevedore", "rita", "recordhall", "recordlock", "recorddock"}
                  or (role in {"kira", "vega", "nika", "ruslan"} and lang == "ru")
                  or (role == "yun" and lang != "en")
                  or (lang == "de" and role in {"raf", "projectionist"}))
        seed = 71 if key in {"roof-stairs", "roof-rain", "roof-check", "roof-lost"} else 42
        if lang == "de":
            if role == "projectionist" or key == "cab-yun-home":
                seed = 155
            elif key in {"cab-tamara-barge", "roof-retry"}:
                seed = 92
            elif key == "roof-rain":
                seed = 501
        elif lang == "ru" and key in {"cab-tamara-drone", "cab-raf-barge", "cab-raf-drone"}:
            seed = 92
        spoken = part[lang].replace("Ruslan,", "Roos-lahn,") if key in {"roof-check", "roof-forty"} and lang == "en" else part[lang]
        if key == "convoy-high":
            spoken = spoken.replace("↓", {"ru": "стрелку вниз", "de": "den Pfeil nach unten", "en": "the down arrow"}[lang])
        if lang == "ru":
            if key in {"convoy-roof", "convoy-high", "convoy-bank"}:
                seed = 92
            elif key in {"convoy-deflect", "convoy-horn", "convoy-low", "convoy-time-open", "convoy-both"}:
                seed = 155
        elif lang == "en" and key in {"convoy-time-open", "convoy-bank"}:
            seed = 92
        if key.startswith("fare-echo-"):
            spoken = spoken.strip('«»„“”').replace('».', '.').replace('42', 'zweiundvierzig')
        if key.startswith("fare-"):
            if lang == "ru":
                if key == "fare-voices":
                    seed = 92
                elif key == "fare-bus":
                    seed = 71
                elif key == "fare-ward":
                    seed = 155
            elif lang == "de":
                if key in {"fare-ward", "fare-screen", "fare-beacon"}:
                    seed = 92
                elif key == "fare-quay":
                    seed = 155
            elif lang == "en":
                if key in {"fare-screen", "fare-lights", "fare-cup", "fare-watch"}:
                    seed = 92
                elif key == "fare-seventh":
                    seed = 155
        description = DESIGN.get(voice, actor["description"]) if design else actor["description"]
        if key == "fare-voices" and lang == "ru":
            description = "A mature Russian woman. A warm female voice, with a hint of huskiness. A grandmother in a good mood."
        if key.startswith("run-") and role == "vega" and key != "run-cradle":
            description = "Female mechanic in her late twenties. Bright clear midrange female studio voice. Friendly conversational explanation. Smooth, matter of fact, calm and precise."
            seed = 92
        if (lang, key) in {("de", "run-decoy"), ("en", "run-gyro"), ("en", "run-decoy"), ("ru", "run-escort")}:
            seed = 155
            if key == "run-gyro":
                spoken = spoken.replace("Gyro.", "Jai-ro.")
        if key.startswith("dock-"):
            if role == "mother":
                design = True
                seed = 92
            elif role == "ruslan" and lang == "de":
                design = True
                description = "A mature man in his late thirties, an easy and conversational male baritone. Natural fluent speech."
                seed = 501
        if key.startswith("meet-"):
            # Use the same character designs as the lines at the six lookouts.
            if role == "sol":
                design = True
                description = "A 32-year-old woman, a lighthouse keeper with a calm feminine, silky clear voice. Naturally melodic."
                seed = 92
            elif role == "grom" and lang == "ru":
                design = True
                description = "Deep masculine voice of a Russian man aged 47. Low, gravelly, kind, confident man speaking clearly."
                seed = 501
            elif role == "ruslan" and lang == "de":
                design = True
                description = "A mature man in his late thirties, an easy and conversational male baritone. Natural fluent speech."
                seed = 501
            elif role == "grom" and lang == "de":
                description = "A middle-aged man with a deep husky bass voice. Speaking with gentle authority and warmth."
                seed = 92
            elif lang == "en" and key in {"meet-vega-place", "meet-vega-ask", "meet-vega-peace", "meet-vega-call", "meet-vega-incoming", "meet-vega-stay"}:
                description = "A young woman. Lively, casual and confident. Clear conversational speech."
                seed = 155
            elif lang == "de" and key in {"meet-vega-place", "meet-vega-tape", "meet-kira-ask", "meet-nika-instead"}:
                description = "Clear conversational German. Calm and direct."
                seed = 92
        direction = part['direction']
        if key.startswith("meet-") and (role == "sol" or (role == "grom" and lang != "en")
                                         or (lang == "de" and (role == "ruslan" or seed == 92))
                                         or (lang == "en" and role == "vega" and seed == 155)):
            direction = "Warm, conversational, clear words."
        if key == "meet-ruslan-ginger" and lang == "en":
            description = "Conversational male baritone in his late thirties. Speak clearly, in a single breath."
            seed = 92
        if key == "meet-nika-share" and lang == "ru":
            seed = 92
        if key == "meet-vega-place" and lang == "en":
            seed = 92
        if key == "dock-call" and lang != "de":
            direction = "A warm and natural conversational tone. Speak with a smile, smoothly, in one breath."
            seed = 92
        if key == "dock-launch" and lang == "en":
            description = "A young woman. Lively, casual and confident."
            direction = "Give friendly advice in a clear conversational voice."
            seed = 92
        if key in {"dock-third", "dock-room", "dock-late", "dock-bell", "dock-second"} and lang == "ru":
            direction = "A warm maternal voice, age 50. Clear, precise standard Russian."
            seed = 155
        if key == "dock-late" and lang == "ru":
            seed = 501
        if key in {"dock-deck", "dock-ask", "dock-part"} and lang == "ru":
            direction = "Quiet, tender and conversational, a little smile."
            seed = 92
        if key == "dock-deck" and lang == "ru":
            seed = 155
        if key == "dock-again" and lang == "en":
            seed = 92
            direction = "A calm and welcoming voice. Pronounce every word clearly."

        if key == "roof-rain" and lang == "de":
            description = "Male native German speaker from Hamburg. Deep bass, age sixty. Conversational clear German."
        yield (
            [key],
            {
                "texts": [spoken],
                "voices": None if design else [actor["voice"]],
                "prompts": [f"Native {name} speaker. {description} {direction} Natural, fluent pace."],
                "seed": seed,
                "temperature": 0.58,
                "top_k": 34,
                "max_tokens": 195,
            },
            {key: {"pause": 195 if key.startswith("roof-") else 260}},
        )

# Keep the same CustomVoice actor across the flashback and today's radio.
# A pickup is independent of take order and other actors in the old batches.
PICKUPS = set("ticket sister morning tune voice tide works why-vega studio-door reel-label reel-tune flood lost vega".split())


def sessions(rows, cast, lang, name):
    # Auditioned readings for exaggerated pitch, stress or long pauses.
    quiet = (
        "Native Russian woman, 28. A calm, intimate, warm adult radio presenter. "
        "Speak quietly in a low register, conversational pace, with gentle surprise."
    )
    natural = "Native Russian speaker. Естественный разговор на русском языке. Спокойно и негромко. Чёткое произношение, обычный темп."
    retakes = {
        "ru": {
            "voice": (815, quiet),
            "reel-tune": (815, quiet),
            **dict.fromkeys(
                "fm-power fm-bus fm-cell fm-call-0 fm-call-3 fm-call-11 fm-call-21 "
                "fm-friendly-23 dock-rail station-families".split(),
                (92, natural),
            ),
        },
        "de": dict.fromkeys(
            ["fm-call-10", "reel-label"],
            (92, "Native German speaker. Natürliches Hochdeutsch, entspannt, normales Sprechtempo."),
        ),
        "en": {
            "why-vega": (155, "Native English speaker. A quiet adult woman, composed and determined, speaking matter of factly."),
            "fm-call-21": (92, "Native English speaker. A calm radio host, warm and clear, natural pace."),
            "station-cup": (155, "Native English speaker. Adult female voice. Warm conversational pace, remembering a morning with your sister."),
        },
    }[lang]
    for key, (seed, prompt) in retakes.items():
        actor = cast[rows[key]["speaker"]]
        yield [key], {
            "texts": [rows[key][lang]],
            "voices": [actor["voice"]],
            "prompts": [prompt],
            "seed": seed,
            "temperature": 0.53, "top_k": 30, "max_tokens": 220,
        }, {key: {}}
    for ids, options, export in legacy_sessions(rows, cast, lang, name):
        keep = {key: settings for key, settings in export.items() if key not in PICKUPS and key not in retakes}
        if keep:
            yield ids, options, keep


if __name__ == "__main__":
    from voices import main

    main("dead-air", sessions)
