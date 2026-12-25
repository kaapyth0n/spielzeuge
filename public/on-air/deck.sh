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
#
# To undo it, remove DEAD AIR from Steam, delete that file and run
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

  printf '\n%s\n' "$app"
  if in_steam; then
    say 'DEAD AIR уже есть в Steam. Если браузер теперь другой, удали её из Steam и запусти команду ещё раз.' \
      'DEAD AIR ist schon in Steam. Bei einem anderen Browser: dort entfernen und den Befehl noch einmal starten.' \
      'DEAD AIR is already in Steam. If you changed the browser, remove it there and run the command again.'
  elif command -v steamos-add-to-steam >/dev/null 2>&1 && pgrep -x steam >/dev/null 2>&1 &&
    steamos-add-to-steam "$entry" </dev/null; then
    say 'Готово: DEAD AIR добавлена в Steam.' 'Fertig: DEAD AIR ist in Steam.' 'Done: DEAD AIR is in Steam.'
  else
    say 'Ярлык готов. Запусти Steam, найди DEAD AIR в меню приложений, правая кнопка мыши, «Add to Steam».' \
      'Die Verknüpfung ist fertig. Starte Steam, such DEAD AIR im Anwendungsmenü, Rechtsklick, „Add to Steam“.' \
      'The shortcut is ready. Start Steam, find DEAD AIR in the application menu, right click, "Add to Steam".'
  fi
  say 'Теперь вернись в игровой режим. У DEAD AIR один раз выбери раскладку с геймпадом: значок геймпада, шаблоны, Gamepad with Mouse Trackpad.' \
    'Geh jetzt zurück in den Spielmodus. Wähle bei DEAD AIR einmal das Gamepad-Layout: Gamepad-Symbol, Vorlagen, Gamepad with Mouse Trackpad.' \
    'Now go back to Gaming Mode. For DEAD AIR choose the gamepad layout once: gamepad icon, templates, Gamepad with Mouse Trackpad.'
}

# Everything runs from here, so half a download does nothing.
main "$@"
