<?php

return [
    'sign_in' => 'Iniciar sesión',
    'go_to_login' => 'Ir al inicio de sesión',
    'failed' => 'No se encontró ninguna cuenta con esas credenciales.',
    'forgot_password' => [
        'label' => '¿Olvidaste tu contraseña?',
        'label_help' => 'Introduce el correo electrónico de tu cuenta para recibir instrucciones.',
        'button' => 'Recuperar cuenta',
    ],
    'reset_password' => [
        'button' => 'Restablecer e iniciar sesión',
    ],
    'two_factor' => [
        'label' => 'Token de 2 factores',
        'label_help' => 'Esta cuenta requiere autenticación en dos pasos. Introduce el código de tu dispositivo.',
        'checkpoint_failed' => 'El token de autenticación en dos pasos no es válido.',
    ],
    'throttle' => 'Demasiados intentos de inicio de sesión. Inténtalo de nuevo en :seconds segundos.',
    'password_requirements' => 'La contraseña debe tener al menos 8 caracteres y ser única para este sitio.',
    '2fa_must_be_enabled' => 'El administrador requiere que actives la autenticación en dos pasos para usar el Panel.',
];
