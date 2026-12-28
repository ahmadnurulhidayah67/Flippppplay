<?php

// CORS: izinkan frontend (origin berbeda) memanggil API.
// Daftar origin diatur lewat .env (CORS_ALLOWED_ORIGINS, dipisah koma), tanpa mengubah kode.
// Setelah mengubah file ini atau .env jalankan: php artisan config:clear
return [

    'paths' => ['api/*', 'storage/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_values(array_filter(array_map(
        'trim',
        explode(',', env(
            'CORS_ALLOWED_ORIGINS',
            'http://127.0.0.1:5500,http://localhost:5500,http://localhost:5173,http://127.0.0.1:5173'
        ))
    ))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // Token dikirim lewat header Authorization (Bearer), bukan cookie.
    'supports_credentials' => false,

];
