#!/usr/bin/env bash
# Puts DEAD AIR into Steam on a Steam Deck. Run it in Konsole on the desktop:
#
#   curl -fsSL https://spielzeuge.kapitonov.su/on-air/deck.sh | bash
#
# It asks for no password and touches only your home folder:
#   1. The browser may read /run/udev, the system's list of gamepads. Without it
#      a browser from Discover notices only a gamepad that is switched on later.
#   2. ~/.local/share/applications/dead-air.desktop opens the game full screen.
#   3. Steam gets DEAD AIR as a non-Steam game.
#   4. Cover, banner and logo go into Steam's folder for your own pictures
#      (userdata/<you>/config/grid). A picture you have chosen yourself stays.
#
# Run it once more whenever you like, for example to get the pictures for a game
# that is already in Steam. To undo it, remove DEAD AIR from Steam, delete that
# file and run
#   flatpak override --user --nofilesystem=/run/udev <browser>
set -euo pipefail

site=https://spielzeuge.kapitonov.su/on-air
browsers='org.mozilla.firefox com.google.Chrome org.chromium.Chromium com.microsoft.Edge com.brave.Browser'

# say <Russian> <German> <English>
say() {
  case "${LC_ALL:-${LC_MESSAGES:-${LANG:-}}}" in
    ru*) printf '%s\n' "$1" ;;
    de*) printf '%s\n' "$2" ;;
    *) printf '%s\n' "$3" ;;
  esac
}

# The saved game stays inside one browser, so with several of them ask.
pick_browser() {
  local app found='' count=0 answer=''
  for app in $browsers; do
    if flatpak info "$app" >/dev/null 2>&1; then
      found="$found $app"
      count=$((count + 1))
    fi
  done
  if [ "$count" -gt 1 ] && { : </dev/tty; } 2>/dev/null; then
    {
      say 'В каком браузере ты уже играешь? Сохранение лежит в нём.' \
        'In welchem Browser spielst du schon? Dort liegt dein Spielstand.' \
        'Which browser do you already play in? Your saved game is there.'
      local i=0
      for app in $found; do
        i=$((i + 1))
        printf '  %s  %s\n' "$i" "$app"
      done
      printf '1-%s [1]: ' "$count"
    } >/dev/tty
    read -r answer </dev/tty || answer=''
  fi
  local i=0
  for app in $found; do
    i=$((i + 1))
    if [ "$i" = "${answer:-1}" ]; then
      printf '%s\n' "$app"
      return
    fi
  done
  # Anything else than a number from the list means the first one.
  for app in $found; do
    printf '%s\n' "$app"
    return
  done
}

in_steam() {
  grep -aqs 'DEAD AIR' "$HOME"/.local/share/Steam/userdata/*/config/shortcuts.vdf
}

# Steam names the pictures after the number it gave the shortcut.
pictures() {
  command -v python3 >/dev/null 2>&1 || return 1
  local dir name result=0
  dir=$(mktemp -d)
  for name in poster wide hero logo; do
    curl -fsSL "$site/steam/$name.png" -o "$dir/$name.png" || result=1
  done
  if [ "$result" = 0 ]; then
    python3 - "$dir" <<'PY' || result=1
import re, shutil, sys, time
from pathlib import Path

new = Path(sys.argv[1])
names = {"poster": "p.png", "wide": ".png", "hero": "_hero.png", "logo": "_logo.png"}
place = '{"nVersion":1,"logoPosition":{"pinnedPosition":"BottomLeft","nWidthPct":42,"nHeightPct":40}}'
entry = re.compile(rb"\x02appid\x00(.{4})\x01appname\x00DEAD AIR\x00", re.S | re.I)
# Steam writes the new shortcut down a moment after it was added.
for attempt in range(12):
    done = False
    for file in Path.home().glob(".local/share/Steam/userdata/*/config/shortcuts.vdf"):
        for number in entry.findall(file.read_bytes()):
            number = int.from_bytes(number, "little")
            grid = file.parent / "grid"
            grid.mkdir(exist_ok=True)
            for name, ending in names.items():
                stem = f"{number}{ending[:-4]}"
                if not any((grid / (stem + kind)).exists() for kind in (".png", ".jpg", ".jpeg")):
                    shutil.copyfile(new / f"{name}.png", grid / f"{stem}.png")
            if not (grid / f"{number}.json").exists():
                (grid / f"{number}.json").write_text(place)
            done = True
    if done:
        sys.exit()
    time.sleep(1)
sys.exit(1)
PY
  fi
  rm -rf "$dir"
  return "$result"
}

main() {
  if ! command -v flatpak >/dev/null 2>&1; then
    say 'Здесь нет Flatpak. Этот ярлык сделан для Steam Deck.' \
      'Hier gibt es kein Flatpak. Diese Verknüpfung ist für das Steam Deck gemacht.' \
      'There is no Flatpak here. This shortcut is made for the Steam Deck.' >&2
    exit 1
  fi
  local app
  app=$(pick_browser)
  if [ -z "$app" ]; then
    say 'Сначала поставь Firefox из магазина Discover, потом запусти команду ещё раз.' \
      'Installiere zuerst Firefox aus Discover und starte den Befehl dann noch einmal.' \
      'Install Firefox from Discover first, then run the command again.' >&2
    exit 1
  fi

  flatpak override --user --filesystem=/run/udev:ro "$app"

  local data="${XDG_DATA_HOME:-$HOME/.local/share}"
  local icon="$data/icons/dead-air.png" entry="$data/applications/dead-air.desktop"
  mkdir -p "$data/icons" "$data/applications"
  curl -fsSL "$site/art/icon.png" -o "$icon" || true
  cat >"$entry" <<END
[Desktop Entry]
Type=Application
Name=DEAD AIR
Exec=/usr/bin/flatpak run $app --kiosk $site/
Icon=$icon
Categories=Game;
Terminal=false
END
  chmod +x "$entry"

  local there=0
  printf '\n%s\n' "$app"
  if in_steam; then
    there=1
    say 'DEAD AIR уже есть в Steam. Если браузер теперь другой, удали её из Steam и запусти команду ещё раз.' \
      'DEAD AIR ist schon in Steam. Bei einem anderen Browser: dort entfernen und den Befehl noch einmal starten.' \
      'DEAD AIR is already in Steam. If you changed the browser, remove it there and run the command again.'
  elif command -v steamos-add-to-steam >/dev/null 2>&1 && pgrep -x steam >/dev/null 2>&1 &&
    steamos-add-to-steam "$entry" </dev/null; then
    there=1
    say 'Готово: DEAD AIR добавлена в Steam.' 'Fertig: DEAD AIR ist in Steam.' 'Done: DEAD AIR is in Steam.'
  else
    say 'Ярлык готов. Запусти Steam, найди DEAD AIR в меню приложений, правая кнопка мыши, «Add to Steam».' \
      'Die Verknüpfung ist fertig. Starte Steam, such DEAD AIR im Anwendungsmenü, Rechtsklick, „Add to Steam“.' \
      'The shortcut is ready. Start Steam, find DEAD AIR in the application menu, right click, "Add to Steam".'
  fi
  if [ "$there" = 1 ]; then
    if pictures; then
      say 'Обложка, фон и логотип на месте. Steam покажет их после перезапуска, а переход в игровой режим его и перезапускает.' \
        'Cover, Hintergrund und Logo liegen bereit. Steam zeigt sie nach einem Neustart, und der Wechsel in den Spielmodus startet Steam neu.' \
        'Cover, background and logo are in place. Steam shows them after a restart, and going to Gaming Mode restarts it.'
    else
      say 'Обложку поставить не вышло. Запусти команду ещё раз чуть позже, игра и без неё работает.' \
        'Das Cover hat nicht geklappt. Starte den Befehl etwas später noch einmal, das Spiel läuft auch ohne.' \
        'The cover did not work out. Run the command again a little later, the game works without it.'
    fi
  fi
  say 'Теперь вернись в игровой режим. У DEAD AIR один раз выбери раскладку с геймпадом: значок геймпада, шаблоны, Gamepad with Mouse Trackpad.' \
    'Geh jetzt zurück in den Spielmodus. Wähle bei DEAD AIR einmal das Gamepad-Layout: Gamepad-Symbol, Vorlagen, Gamepad with Mouse Trackpad.' \
    'Now go back to Gaming Mode. For DEAD AIR choose the gamepad layout once: gamepad icon, templates, Gamepad with Mouse Trackpad.'
}

# Everything runs from here, so half a download does nothing.
main "$@"
