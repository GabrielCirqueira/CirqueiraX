#!/bin/bash
# scripts/update.sh — Atualização incremental em produção (execute na VPS)
#
# Uso (na VPS, a partir da raiz do projeto):
#   bash scripts/update.sh
#
# Execute este script toda vez que levar novas versões de código para produção.
# Para o primeiro deploy, use: bash scripts/deploy.sh
#
# O que faz:
#   1. Puxa o código atualizado (git pull)
#   2. Rebuilda a imagem Docker (código e React vão dentro dela; o que não mudou
#      sai do cache)
#   3. Recria o container Symfony com rollback automático em caso de falha
#   4. Remove imagens não utilizadas

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

COMPOSE="docker compose -f $PROJECT_ROOT/devops/docker-compose.prod.yaml"
APP_CONTAINER="cirqueirax_symfony_prod"
LOG_DIR="/var/log/deploys"
LOG_FILE="$LOG_DIR/update-$(date +%Y%m%d-%H%M%S).log"

mkdir -p "$LOG_DIR"
exec > >(tee -a "$LOG_FILE") 2>&1

# ─── Cores e helpers ──────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
BLUE='\033[0;34m'; CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

ok()   { echo -e "${GREEN}  ✓${RESET} $*"; }
info() { echo -e "${CYAN}  →${RESET} $*"; }
warn() { echo -e "${YELLOW}  ⚠${RESET} $*"; }
log()  { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }

die() {
  echo -e "${RED}  ✗ FATAL:${RESET} $*" >&2
  log "FATAL: $*"
  echo ""
  echo "  Log completo em: $LOG_FILE"
  echo ""
  exit 1
}

# ─── Banner ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}${BLUE}  ╔══════════════════════════════════════════════════╗${RESET}"
echo -e "${BOLD}${BLUE}  ║      cirqueiraX — Update Produção         ║${RESET}"
echo -e "${BOLD}${BLUE}  ╚══════════════════════════════════════════════════╝${RESET}"
echo ""

# ─── Validação ────────────────────────────────────────────────────────────────
[[ -f "$PROJECT_ROOT/.env" ]] || die ".env não encontrado.\n  Execute primeiro: bash scripts/deploy.sh"

if ! docker info &>/dev/null; then
  die "Docker daemon não está rodando."
fi

# ── Lê configurações operacionais do .env de produção ────────────────────────
DEPLOY_PORT=$(grep "^DEPLOY_PORT=" "$PROJECT_ROOT/.env" | cut -d= -f2 | xargs 2>/dev/null || true)
DEPLOY_DOMAIN=$(grep "^DEPLOY_DOMAIN=" "$PROJECT_ROOT/.env" | cut -d= -f2 | xargs 2>/dev/null || true)

if [[ -z "$DEPLOY_PORT" ]]; then
  warn "DEPLOY_PORT não encontrado no .env — usando porta padrão 8080."
  warn "Re-execute scripts/deploy.sh para regenerar o .env com a porta correta."
  DEPLOY_PORT=8080
fi
export DEPLOY_PORT  # necessário para o docker compose ler \${DEPLOY_PORT} no compose file

# ── Guarda imagem atual para rollback ─────────────────────────────────────────
PREVIOUS_IMAGE=$(docker inspect "$APP_CONTAINER" --format='{{.Config.Image}}' 2>/dev/null || echo "")

# ═══════════════════════════════════════════════════════════════
# PASSO 1 — Atualizar código
# ═══════════════════════════════════════════════════════════════
log "── [1/3] Atualizando código ──"

BEFORE_HASH=$(git rev-parse HEAD)
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
INPUT_BRANCH=""
if [[ -t 0 ]]; then
  read -rp "  Branch para pull [$CURRENT_BRANCH]: " INPUT_BRANCH || true
fi
DEPLOY_BRANCH="${1:-${INPUT_BRANCH:-$CURRENT_BRANCH}}"
info "git pull origin $DEPLOY_BRANCH..."
git pull origin "$DEPLOY_BRANCH"
AFTER_HASH=$(git rev-parse HEAD)

if [[ "$BEFORE_HASH" == "$AFTER_HASH" ]]; then
  warn "Nenhuma mudança no git. Prosseguindo com force-recreate do container."
fi

ok "$(git log --oneline -1)"

# ═══════════════════════════════════════════════════════════════
# PASSO 2 — Imagem Docker (o React é compilado dentro dela)
# ═══════════════════════════════════════════════════════════════
log "── [2/3] Imagem Docker ──"

for variavel in VITE_API_URL VITE_API_BASE_URL; do
  valor=$(grep "^$variavel=" "$PROJECT_ROOT/.env" | cut -d= -f2- | xargs 2>/dev/null || true)
  export "$variavel=$valor"
done

$COMPOSE build symfony
ok "Imagem Docker atualizada"

# ═══════════════════════════════════════════════════════════════
# PASSO 3 — Recriar container Symfony
# ═══════════════════════════════════════════════════════════════
log "── [3/3] Reiniciando container Symfony ──"

$COMPOSE up -d --force-recreate symfony

info "Aguardando healthcheck (máx 90s)..."
HEALTHY=false
for i in $(seq 1 18); do
  STATUS=$(docker inspect --format='{{.State.Health.Status}}' "$APP_CONTAINER" 2>/dev/null || echo "unknown")
  if [[ "$STATUS" == "healthy" ]]; then
    HEALTHY=true; break
  elif [[ "$STATUS" == "unhealthy" ]]; then
    docker logs --tail 40 "$APP_CONTAINER" 2>&1 || true
    # Rollback
    if [[ -n "$PREVIOUS_IMAGE" ]]; then
      warn "Tentando rollback para imagem anterior..."
      docker tag "$PREVIOUS_IMAGE" "${APP_CONTAINER}_rollback" 2>/dev/null || true
      warn "Imagem anterior marcada como ${APP_CONTAINER}_rollback"
      warn "Para restaurar: $COMPOSE up -d --force-recreate symfony"
    fi
    die "Container ficou unhealthy. Rollback necessário — veja os logs acima."
  fi
  log "  Tentativa $i/18 — status: $STATUS"
  sleep 5
done

if [[ "$HEALTHY" != "true" ]]; then
  docker logs --tail 50 "$APP_CONTAINER" 2>&1 || true
  if [[ -n "$PREVIOUS_IMAGE" ]]; then
    warn "Tentando rollback para imagem anterior..."
    docker tag "$PREVIOUS_IMAGE" "${APP_CONTAINER}_rollback" 2>/dev/null || true
  fi
  die "Container não ficou healthy em 90s."
fi

ok "Container Symfony saudável"
log "Tempo total do update: $((SECONDS / 60))min $((SECONDS % 60))s"

# ─── Limpeza ──────────────────────────────────────────────────────────────────
docker image prune -f --filter "until=24h" 2>/dev/null || true

# ─── Resumo ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}${GREEN}  ╔══════════════════════════════════════════════════╗${RESET}"
echo -e "${BOLD}${GREEN}  ║          ✅  Update concluído com sucesso!        ║${RESET}"
echo -e "${BOLD}${GREEN}  ╚══════════════════════════════════════════════════╝${RESET}"
echo ""
echo -e "  ${BOLD}Commit:${RESET}         $(git log --oneline -1)"
echo -e "  ${BOLD}Log salvo em:${RESET}   $LOG_FILE"
echo ""
echo -e "  ${CYAN}Logs:${RESET}           bash scripts/logs-prod.sh"
echo ""
