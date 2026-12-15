#!/bin/sh
set -e

php artisan config:clear
php artisan migrate --force

if [ ! -L public/storage ]; then
    php artisan storage:link
fi

php artisan config:cache
php artisan view:cache

chown -R www-data:www-data storage bootstrap/cache

exec apache2-foreground