#!/usr/bin/env sh
set -eu

INSTALL_DIR="${DECKCRAFT_HOME:-$HOME/.deckcraft}"
echo "Installing DeckCraft into $INSTALL_DIR ..."

if [ -d "$INSTALL_DIR/.git" ]; then
  git -C "$INSTALL_DIR" pull --ff-only --quiet
else
  rm -rf "$INSTALL_DIR"
  git clone --depth 1 --quiet https://github.com/cltstl543/deckcraft.git "$INSTALL_DIR"
fi

node "$INSTALL_DIR/bin/deckcraft.js" install --target all

echo ""
echo "DeckCraft installed! Run a quick demo:"
echo "  node \"$INSTALL_DIR/bin/deckcraft.js\" init pitch.md && node \"$INSTALL_DIR/bin/deckcraft.js\" serve pitch.md"
