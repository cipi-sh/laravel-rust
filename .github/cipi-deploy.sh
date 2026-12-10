#!/usr/bin/env bash
#
# Deploy this repository's app on a Cipi server, check that it answers,
# and roll back if the new release is live but unhealthy.
#
# Called by .github/workflows/deploy.yml. Two ways to reach the server:
#
#   CIPI_DEPLOY_VIA=api  (default)  the Cipi REST API, with a token that can only deploy
#   CIPI_DEPLOY_VIA=ssh             SSH as the `cipi` user, running `sudo cipi deploy`
#
# Settings (GitHub → Settings → Secrets and variables → Actions):
#   variables: CIPI_APP, HEALTH_URL, CIPI_DEPLOY_VIA (optional), CIPI_DEPLOY_TIMEOUT (optional, minutes)
#   secrets:   CIPI_API_URL + CIPI_API_TOKEN            (api)
#              SERVER_HOST + SERVER_SSH_KEY + SERVER_KNOWN_HOSTS (ssh)
#
set -euo pipefail

: "${CIPI_APP:?Set the repository variable CIPI_APP to the app name on the server}"
: "${HEALTH_URL:?Set the repository variable HEALTH_URL, e.g. https://blog.example.com/up}"

[[ "$CIPI_APP" =~ ^[a-z][a-z0-9]{2,31}$ ]] || { echo "::error::CIPI_APP '$CIPI_APP' is not a valid Cipi app name"; exit 1; }

via="${CIPI_DEPLOY_VIA:-api}"
timeout_minutes="${CIPI_DEPLOY_TIMEOUT:-30}"

healthy() {
    curl -fsS --retry 6 --retry-delay 5 --retry-all-errors -o /dev/null "$HEALTH_URL"
}

deploy_over_api() {
    : "${CIPI_API_URL:?Add the secret CIPI_API_URL (sudo cipi api status)}"
    : "${CIPI_API_TOKEN:?Add the secret CIPI_API_TOKEN (sudo cipi api token create --abilities=deploy-manage)}"

    local base="${CIPI_API_URL%/}"
    api() { curl -fsS -H "Authorization: Bearer ${CIPI_API_TOKEN}" -H "Accept: application/json" "$@"; }

    local job
    job=$(api -X POST "${base}/api/apps/${CIPI_APP}/deploy" | jq -r '.job_id')
    [[ -n "$job" && "$job" != null ]] || { echo "::error::The Cipi API did not queue a deploy"; exit 1; }
    echo "Deploy of ${CIPI_APP} queued as job ${job}"

    local status=pending deadline=$((SECONDS + timeout_minutes * 60))
    while ((SECONDS < deadline)); do
        status=$(api "${base}/api/jobs/${job}" | jq -r '.data.status') || status=unknown
        case "$status" in completed | failed) break ;; esac
        echo "… ${status}"
        sleep 10
    done

    if [[ "$status" != completed ]]; then
        api "${base}/api/jobs/${job}" | jq -r '.data.output // empty' || true
        # A failed build publishes nothing: the previous release is still live, so there is nothing to roll back.
        echo "::error::Deploy ${status}: the previous release is still serving"
        exit 1
    fi

    if ! healthy; then
        api -X POST "${base}/api/apps/${CIPI_APP}/deploy/rollback" >/dev/null || true
        echo "::error::${HEALTH_URL} did not answer after the deploy: rolled back to the previous release"
        exit 1
    fi
}

deploy_over_ssh() {
    : "${SERVER_HOST:?Add the secret SERVER_HOST}"

    ssh -o BatchMode=yes "cipi@${SERVER_HOST}" "sudo cipi deploy ${CIPI_APP}"

    if ! healthy; then
        ssh -o BatchMode=yes "cipi@${SERVER_HOST}" "sudo cipi deploy ${CIPI_APP} --rollback" || true
        echo "::error::${HEALTH_URL} did not answer after the deploy: rolled back to the previous release"
        exit 1
    fi
}

case "$via" in
    api) deploy_over_api ;;
    ssh) deploy_over_ssh ;;
    *) echo "::error::CIPI_DEPLOY_VIA must be api or ssh, not '${via}'"; exit 1 ;;
esac

echo "Deployed ${CIPI_APP}: ${HEALTH_URL} answers"
