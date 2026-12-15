#!/bin/sh
set -e

i=0
until php artisan migrate --force; do
  i=$((i + 1))
  if [ "$i" -gt 15 ]; then
    echo "migrate failed"
    exit 1
  fi
  sleep 2
done

exec php artisan serve --host=0.0.0.0 --port=8000
