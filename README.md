# Circle: professional network (React + Laravel + Sanctum)

Requires XAMPP (PHP 8.0, MySQL), Composer, Node 18+. Create a MySQL database named `circle`.

## API
    composer create-project laravel/laravel:^9.0 server
    cd server
    xcopy ..\api . /E /Y
    # set DB_DATABASE=circle in .env
    php artisan storage:link
    php artisan migrate --seed
    php artisan serve

## Web
    cd web && npm install && npm run dev

Open http://localhost:5173. Demo login: demo@circle.test / password123

## Structure
- api/: files copied over a fresh Laravel app (models, controllers, resources, routes)
- web/src/api: HTTP client; context: auth; hooks: feed logic
- web/src/components: ui (reusable), feed, layout; pages: screens
- web/src/styles: design tokens at the top of app.css
