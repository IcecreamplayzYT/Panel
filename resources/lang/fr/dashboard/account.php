<?php

return [
    'email' => [
        'title' => 'Mettre à jour votre e-mail',
        'updated' => 'Votre adresse e-mail a été mise à jour.',
    ],
    'password' => [
        'title' => 'Changer votre mot de passe',
        'requirements' => 'Le mot de passe doit contenir au moins 8 caractères.',
        'updated' => 'Votre mot de passe a été mis à jour.',
    ],
    'two_factor' => [
        'button' => 'Configurer la 2FA',
        'disabled' => 'La double authentification a été désactivée.',
        'enabled' => 'La double authentification a été activée !',
        'invalid' => 'Le jeton fourni est invalide.',
        'setup' => [
            'title' => 'Configurer la double authentification',
            'help' => 'Impossible de scanner ? Entrez ce code :',
            'field' => 'Entrer le jeton',
        ],
        'disable' => [
            'title' => 'Désactiver la double authentification',
            'field' => 'Entrer le jeton',
        ],
    ],
];
