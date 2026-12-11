<?php

return [
    'email' => [
        'title' => 'Actualiza tu correo',
        'updated' => 'Tu correo electrónico ha sido actualizado.',
    ],
    'password' => [
        'title' => 'Cambia tu contraseña',
        'requirements' => 'Tu nueva contraseña debe tener al menos 8 caracteres.',
        'updated' => 'Tu contraseña ha sido actualizada.',
    ],
    'two_factor' => [
        'button' => 'Configurar autenticación en dos pasos',
        'disabled' => 'La autenticación en dos pasos ha sido desactivada en tu cuenta.',
        'enabled' => 'La autenticación en dos pasos ha sido activada en tu cuenta.',
        'invalid' => 'El token proporcionado no es válido.',
        'setup' => [
            'title' => 'Configurar autenticación en dos pasos',
            'help' => '¿No puedes escanear el código? Introduce este código en tu app:',
            'field' => 'Introducir token',
        ],
        'disable' => [
            'title' => 'Desactivar autenticación en dos pasos',
            'field' => 'Introducir token',
        ],
    ],
];
