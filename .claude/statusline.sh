#!/usr/bin/env bash
# statusline.sh · línea de estado (mod de uso, parte 2)
# Muestra la vertical de TaskFlow AI sobre la que se está hablando en esta sesión.
archivo="${CLAUDE_PROJECT_DIR:-.}/.claude/.vertical-activa"
vertical=$(cat "$archivo" 2>/dev/null)
echo "Vertical activa: ${vertical:-(ninguna)}"
