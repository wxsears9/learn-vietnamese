#!/bin/zsh
# Double-click to make the AI copy of a voice from the sample file in Downloads.
cd "${0:A:h}/../.." || exit 1
if [[ ! -x voice/env/bin/python ]]; then
  echo "Setting up (once)…"
  python3 -m venv voice/env && voice/env/bin/pip install -q -r tools/voice/requirements.txt || { echo "Setup didn't finish. Check your internet connection and try again."; exit 1; }
fi
HF_HOME="$PWD/voice/models" HF_HUB_DISABLE_TELEMETRY=1 voice/env/bin/python tools/voice/make_voice.py "$@"
echo
echo "You can close this window."
