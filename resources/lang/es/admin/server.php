<?php

return [
    'exceptions' => [
        'no_new_default_allocation' => 'Intentas eliminar la asignación predeterminada sin una de respaldo.',
        'marked_as_failed' => 'Este servidor falló en una instalación previa. No se puede cambiar su estado.',
        'skipping_install_script' => 'Este servidor omite su script de instalación. Reinstalar no está disponible.',
        'bad_variable' => 'Error de validación con la variable :name.',
        'daemon_exception' => 'Error al comunicarse con el daemon (HTTP/:code). (id: :request_id)',
        'default_allocation_not_found' => 'No se encontró la asignación predeterminada solicitada en este servidor.',
    ],
    'alerts' => [
        'startup_changed' => 'Configuración de inicio actualizada.',
        'server_deleted' => 'Servidor eliminado correctamente del sistema.',
        'server_created' => 'Servidor creado correctamente en el panel.',
        'build_updated' => 'Detalles de recursos del servidor actualizados.',
        'suspension_toggled' => 'El estado de suspensión del servidor cambió a :status.',
        'rebuild_on_boot' => 'Este servidor se reconstruirá en el próximo inicio.',
        'install_toggled' => 'El estado de instalación del servidor ha cambiado.',
        'server_reinstalled' => 'Este servidor se ha puesto en cola para reinstalación.',
        'details_updated' => 'Detalles del servidor actualizados correctamente.',
        'docker_image_updated' => 'Imagen Docker predeterminada actualizada. Se requiere reiniciar.',
        'node_required' => 'Debes tener al menos un nodo configurado antes de crear un servidor.',
        'transfer_nodes_required' => 'Debes tener al menos dos nodos configurados para transferir servidores.',
        'transfer_started' => 'Se ha iniciado la transferencia del servidor.',
        'transfer_not_viable' => 'El nodo seleccionado no tiene suficiente memoria o disco disponible.',
    ],
];
