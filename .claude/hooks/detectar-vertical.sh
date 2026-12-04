#!/usr/bin/env bash
# detectar-vertical.sh · hook UserPromptSubmit (mod de uso, parte 1)
# Busca en el mensaje del usuario a qué vertical de TaskFlow AI se refiere
# (Manufactura, Agroindustria o Finanzas/Fiscal) y la guarda para el statusline.
# Nunca bloquea: siempre exit 0.

archivo="${CLAUDE_PROJECT_DIR:-.}/.claude/.vertical-activa"
entrada=$(cat)
prompt=$(printf '%s' "$entrada" | jq -r '.prompt // empty' | tr '[:upper:]' '[:lower:]')

if printf '%s' "$prompt" | grep -Eq 'manufactura|automotriz|l[ií]nea de producci[oó]n|mantenimiento predictivo'; then
  echo "Manufactura" > "$archivo"
elif printf '%s' "$prompt" | grep -Eq 'agroindustria|exportaci[oó]n|fitosanitari|senasica'; then
  echo "Agroindustria" > "$archivo"
elif printf '%s' "$prompt" | grep -Eq 'finanzas|fiscal|cnbv|sat\b|pld\b|despacho fiscal'; then
  echo "Finanzas/Fiscal" > "$archivo"
fi

exit 0
