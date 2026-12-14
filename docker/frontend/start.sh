#!/bin/bash
set -e

cd /app/apps/owner-web
HOSTNAME=127.0.0.1 PORT=3000 npm run start &
NEXT_PID=$!

nginx -g "daemon off;" &
NGINX_PID=$!

trap "kill $NEXT_PID $NGINX_PID 2>/dev/null || true" TERM INT

wait -n $NEXT_PID $NGINX_PID
EXIT_CODE=$?
kill $NEXT_PID $NGINX_PID 2>/dev/null || true
exit $EXIT_CODE
