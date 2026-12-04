#!/bin/sh
set -e

# Sign-in comes from the environment, the same variables as .env.
if [ -z "$AUTH_USERNAME" ] || [ -z "$AUTH_PASSWORD" ]; then
  echo "watch later now: set AUTH_USERNAME and AUTH_PASSWORD (see docker-compose.yml)." >&2
  exit 1
fi

# No AUTH_SECRET given: make one once and keep it in the data volume,
# so restarts and image updates don't sign you out.
if [ -z "$AUTH_SECRET" ]; then
  secret_file="$DATA_DIR/.auth-secret"
  if [ ! -s "$secret_file" ]; then
    node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))" > "$secret_file"
    chmod 600 "$secret_file"
  fi
  AUTH_SECRET="$(cat "$secret_file")"
  export AUTH_SECRET
fi

exec "$@"
