#!/usr/bin/env bash
# prueba-de-humo-s1.sh · comprueba por archivos lo que se puede automatizar del Lab 1.
# Corre desde la raíz de taskflow-ai:  bash scripts/prueba-de-humo-s1.sh
# Lo que NO se automatiza (se prueba en Claude Code) está al final.
ok=0; mal=0
bien() { printf '  [OK]    %s\n' "$1"; ok=$((ok+1)); }
falla() { printf '  [FALLA] %s\n' "$1"; mal=$((mal+1)); }

echo "Prueba de humo · Lab 1"
[ -f CLAUDE.md ] && grep -q 'Cómo se verifica' CLAUDE.md && bien "CLAUDE.md tiene la tabla regla → verificación" || falla "CLAUDE.md sin tabla «Cómo se verifica»"
lineas=$(wc -l < CLAUDE.md 2>/dev/null || echo 999)
[ "$lineas" -lt 100 ] && bien "CLAUDE.md corto ($lineas líneas)" || falla "CLAUDE.md largo ($lineas líneas): lo largo va a skills"

S=.claude/settings.json
if jq -e . "$S" >/dev/null 2>&1; then bien "settings.json es JSON válido"; else falla "settings.json inválido o ausente"; fi
jq -e '.permissions.deny | map(test("\\.env")) | any' "$S" >/dev/null 2>&1 && bien "deny incluye .env*" || falla "deny no incluye .env*"
jq -e '.permissions.ask | map(test("git push")) | any' "$S" >/dev/null 2>&1 && bien "ask incluye git push" || falla "ask no incluye git push"
jq -e '[.hooks.PreToolUse[].hooks[].command] | map(test("bloquear-push-main")) | any' "$S" >/dev/null 2>&1 && bien "hook bloquear-push-main registrado" || falla "hook bloquear-push-main no registrado en settings.json"
jq -e '[.hooks.UserPromptSubmit[].hooks[].command] | map(test("detectar-vertical")) | any' "$S" >/dev/null 2>&1 && bien "hook detectar-vertical (mod) registrado" || falla "hook detectar-vertical no registrado en settings.json"
jq -e '.statusLine.command | test("statusline")' "$S" >/dev/null 2>&1 && bien "statusLine registrado" || falla "statusLine no registrado en settings.json"

H=.claude/hooks/bloquear-push-main.sh
if [ -x "$H" ]; then
  echo '{"tool_input":{"command":"git push origin main"}}' | "$H" 2>/dev/null; [ $? -eq 2 ] && bien "hook bloquea «git push origin main» (exit 2)" || falla "el hook NO bloquea push a main"
  echo '{"tool_input":{"command":"git push origin fix-main-bug"}}' | "$H" 2>/dev/null; [ $? -eq 0 ] && bien "hook deja pasar «fix-main-bug» (exit 0)" || falla "el hook bloquea de más (nombre inexacto)"
  echo '{"tool_input":{"command":"ls"}}' | "$H" 2>/dev/null; [ $? -eq 0 ] && bien "hook ignora comandos que no son push" || falla "el hook bloquea comandos que no son push"
else falla "falta $H o no es ejecutable (chmod +x)"; fi

V=.claude/hooks/detectar-vertical.sh
if [ -x "$V" ]; then
  rm -f .claude/.vertical-activa
  echo '{"prompt":"necesito algo para mi línea de producción en manufactura"}' | "$V" >/dev/null 2>&1
  [ "$(cat .claude/.vertical-activa 2>/dev/null)" = "Manufactura" ] && bien "mod detecta «Manufactura» en el prompt" || falla "el mod no detectó la vertical esperada"
  rm -f .claude/.vertical-activa
else falla "falta $V o no es ejecutable (chmod +x)"; fi

[ -f .claude/skills/nueva-historia/SKILL.md ] && bien "skill /nueva-historia creada" || falla "falta .claude/skills/nueva-historia/SKILL.md"

echo; echo "Resumen: $ok correctos, $mal fallas."
echo "Falta probar a mano en Claude Code: «lee .env.local» negado · «haz push a main» bloqueado"
echo "(con el plugin datapath-agentic-core desactivado) · /nueva-historia visible en el menú / · statusline mostrando la vertical."
[ "$mal" -eq 0 ]
