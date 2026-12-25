"""Press the iOS Simulator with several fingers at exact times.

    python3 scripts/ios-touch/touch.py start <simulator UDID>      keeps running, about 10 s to get ready
    python3 scripts/ios-touch/touch.py send '[[[0, 90, 110], [1.1, 90, 110]], [[0.4, 60, 1140], [0.45, 60, 1140]]]'
    python3 scripts/ios-touch/touch.py stop

Every list is one press of one finger: [seconds, x, y] from touching down to
lifting. The example rests one finger for 1.1 s and taps with another one.
Points count from the top left corner of the upright device, also when it lies
on its side: in landscape with the home bar below, a CSS point (x, y) is
(screen width - y - status bar, x) if the device was turned to the left.

Needs Xcode. Open the page first, the tool does not come to the front.
"""
import json
import os
import subprocess as sp
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / "tmp/ios-touch"


def send(touches):
    done, new = WORK / "done", WORK / "new.json"
    done.unlink(missing_ok=True)
    new.write_text(json.dumps(touches))
    new.rename(WORK / "next.json")
    for _ in range(300):
        if done.is_file() or not touches:
            break
        time.sleep(0.1)
    else:
        sys.exit("No answer. Is `touch.py start` running?")
    print(done.read_text() if touches else "stopped")  # "1 (null)" means every touch was sent


def start(device):
    WORK.mkdir(parents=True, exist_ok=True)
    for name in ("ready", "done", "next.json"):
        (WORK / name).unlink(missing_ok=True)
    common = ["-quiet", "-project", str(HERE / "Touch.xcodeproj"), "-scheme", "Touch", "-derivedDataPath", str(WORK / "build"),
              "-destination", f"platform=iOS Simulator,id={device}"]  # fmt: skip
    sp.run(["xcodebuild", "build-for-testing", *common], check=True, stdout=sp.DEVNULL, stderr=sp.DEVNULL)
    env = {**os.environ, "TEST_RUNNER_TOUCH_DIR": str(WORK)}
    sp.run(["xcodebuild", "test-without-building", *common, "-parallel-testing-enabled", "NO"], env=env)


if __name__ == "__main__":
    match sys.argv[1:]:
        case ["start", device]:
            start(device)
        case ["send", touches]:
            send(json.loads(touches))
        case ["stop"]:
            send([])
        case _:
            sys.exit(__doc__)
