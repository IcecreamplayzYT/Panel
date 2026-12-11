<?php

return [
    'auth' => [
        'fail' => 'Inicio de sesión fallido',
        'success' => 'Sesión iniciada',
        'password-reset' => 'Contraseña restablecida',
        'reset-password' => 'Solicitó restablecer contraseña',
        'checkpoint' => 'Autenticación en dos pasos solicitada',
        'recovery-token' => 'Usó código de recuperación 2FA',
        'token' => 'Completó verificación en dos pasos',
        'ip-blocked' => 'Solicitud bloqueada desde IP no listada para :identifier',
        'sftp' => [
            'fail' => 'Inicio de sesión SFTP fallido',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'Creó un nuevo usuario :email',
        ],
        'account' => [
            'email-changed' => 'Cambió el correo de :old a :new',
            'password-changed' => 'Cambió la contraseña',
        ],
        'api-key' => [
            'create' => 'Creó la clave API :identifier',
            'delete' => 'Eliminó la clave API :identifier',
        ],
        'ssh-key' => [
            'create' => 'Añadió la clave SSH :fingerprint a la cuenta',
            'delete' => 'Eliminó la clave SSH :fingerprint de la cuenta',
        ],
        'two-factor' => [
            'create' => 'Activó la autenticación 2FA',
            'delete' => 'Desactivó la autenticación 2FA',
        ],
    ],
    'server' => [
        'reinstall' => 'Reinstaló el servidor',
        'console' => [
            'command' => 'Ejecutó ":command" en el servidor',
        ],
        'power' => [
            'start' => 'Inició el servidor',
            'stop' => 'Detuvo el servidor',
            'restart' => 'Reinició el servidor',
            'kill' => 'Forzó la detención del servidor',
        ],
        'backup' => [
            'download' => 'Descargó la copia :name',
            'delete' => 'Eliminó la copia :name',
            'restore' => 'Restauró la copia :name (archivos eliminados: :truncate)',
            'restore-complete' => 'Completó la restauración de la copia :name',
            'restore-failed' => 'Falló la restauración de la copia :name',
            'start' => 'Inició una nueva copia :name',
            'complete' => 'Marcó la copia :name como completada',
            'fail' => 'Marcó la copia :name como fallida',
            'lock' => 'Bloqueó la copia :name',
            'unlock' => 'Desbloqueó la copia :name',
        ],
        'database' => [
            'create' => 'Creó la base de datos :name',
            'rotate-password' => 'Rotó la contraseña de la base de datos :name',
            'delete' => 'Eliminó la base de datos :name',
        ],
        'file' => [
            'compress_one' => 'Comprimió :directory:files.0',
            'compress_other' => 'Comprimió :count archivos en :directory',
            'read' => 'Leyó :file',
            'copy' => 'Copió :file',
            'create-directory' => 'Creó el directorio :directory:name',
            'decompress' => 'Descomprimió :files en :directory',
            'delete_one' => 'Eliminó :directory:files.0',
            'delete_other' => 'Eliminó :count archivos en :directory',
            'download' => 'Descargó :file',
            'pull' => 'Descargó un archivo remoto desde :url a :directory',
            'rename_one' => 'Renombró :directory:files.0.from a :directory:files.0.to',
            'rename_other' => 'Renombró :count archivos en :directory',
            'write' => 'Escribió contenido nuevo en :file',
            'upload' => 'Inició una subida de archivo',
            'uploaded' => 'Subió :directory:file',
        ],
        'sftp' => [
            'denied' => 'Acceso SFTP bloqueado por permisos',
            'create_one' => 'Creó :files.0',
            'create_other' => 'Creó :count archivos nuevos',
            'write_one' => 'Modificó :files.0',
            'write_other' => 'Modificó :count archivos',
            'delete_one' => 'Eliminó :files.0',
            'delete_other' => 'Eliminó :count archivos',
            'create-directory_one' => 'Creó el directorio :files.0',
            'create-directory_other' => 'Creó :count directorios',
            'rename_one' => 'Renombró :files.0.from a :files.0.to',
            'rename_other' => 'Renombró o movió :count archivos',
        ],
        'allocation' => [
            'create' => 'Añadió :allocation al servidor',
            'notes' => 'Actualizó notas de :allocation de ":old" a ":new"',
            'primary' => 'Estableció :allocation como asignación principal',
            'delete' => 'Eliminó la asignación :allocation',
        ],
        'schedule' => [
            'create' => 'Creó el horario :name',
            'update' => 'Actualizó el horario :name',
            'execute' => 'Ejecutó manualmente el horario :name',
            'delete' => 'Eliminó el horario :name',
        ],
        'task' => [
            'create' => 'Creó tarea ":action" para el horario :name',
            'update' => 'Actualizó tarea ":action" para el horario :name',
            'delete' => 'Eliminó una tarea del horario :name',
        ],
        'settings' => [
            'rename' => 'Renombró el servidor de :old a :new',
            'description' => 'Cambió la descripción del servidor de :old a :new',
        ],
        'startup' => [
            'edit' => 'Cambió la variable :variable de ":old" a ":new"',
            'image' => 'Actualizó la imagen Docker de :old a :new',
        ],
        'subuser' => [
            'create' => 'Añadió a :email como subusuario',
            'update' => 'Actualizó permisos de subusuario para :email',
            'delete' => 'Eliminó a :email como subusuario',
        ],
    ],
];
