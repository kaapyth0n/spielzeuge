"""Anchor Mila's reactions to her own synthetic introduction in each language."""


def sessions(rows, cast, lang, name):
    for key, row in rows.items():
        if key == 'hello':
            continue
        yield [key], dict(
            texts=[row[lang]], prompts=[], voices=[], reference='hello',
            seed=448, temperature=0.56, top_k=28, max_tokens=125,
        ), {key: {}}
