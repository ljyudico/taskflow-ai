#!/usr/bin/env bash
# bloquear-push-main.sh · hook PreToolUse para la herramienta Bash.
# Recibe un JSON por stdin; exit 2 bloquea la llamada y manda stderr a Claude.
# Requiere jq.

entrada=$(cat)
cmd=$(printf '%s' "$entrada" | jq -r '.tool_input.command // empty')

case "$cmd" in
  *"git push"*) ;;
  *) exit 0 ;;
esac

rama_actual=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)

# 1) push explícito a main o master (origin main, HEAD:main, +main ...)
if printf '%s' "$cmd" | grep -Eq '(^|[[:space:]:+])(main|master)([[:space:]]|$)'; then
  echo "Bloqueado: no se hace push a main. Crea una rama y abre un PR." >&2
  exit 2
fi

# 2) «git push» a secas estando parado en main o master
if printf '%s' "$cmd" | grep -Eq 'git[[:space:]]+push[[:space:]]*($|[;&|])'; then
  if [ "$rama_actual" = "main" ] || [ "$rama_actual" = "master" ]; then
    echo "Bloqueado: estás en $rama_actual. Crea una rama y abre un PR." >&2
    exit 2
  fi
fi

exit 0
