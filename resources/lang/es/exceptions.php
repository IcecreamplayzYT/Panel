<?php

return [
    'daemon_connection_failed' => 'Hubo una excepción al comunicarse con el daemon (HTTP/:code). Esta excepción ha sido registrada.',
    'node' => [
        'servers_attached' => 'Un nodo no debe tener servidores vinculados para poder eliminarse.',
        'daemon_off_config_updated' => 'La configuración del daemon se actualizó, pero ocurrió un error al actualizar automáticamente config.yml en el daemon.',
    ],
    'allocations' => [
        'server_using' => 'Un servidor usa actualmente esta asignación. Solo se puede eliminar si ningún servidor la está usando.',
        'too_many_ports' => 'No se admite añadir más de 1000 puertos en un solo rango.',
        'invalid_mapping' => 'El mapeo proporcionado para :port no es válido.',
        'cidr_out_of_range' => 'La notación CIDR solo permite máscaras entre /25 y /32.',
        'port_out_of_range' => 'Los puertos de una asignación deben ser mayores a 1024 y menores o iguales a 65535.',
    ],
    'nest' => [
        'delete_has_servers' => 'No se puede eliminar un Nest con servidores activos vinculados.',
        'egg' => [
            'delete_has_servers' => 'No se puede eliminar un Egg con servidores activos vinculados.',
            'invalid_copy_id' => 'El Egg seleccionado para copiar el script no existe o copia un script de otro.',
            'must_be_child' => 'La directiva "Copiar configuración de" debe pertenecer al mismo Nest.',
            'has_children' => 'Este Egg es padre de uno o más Eggs. Elimina esos Eggs primero.',
        ],
        'variables' => [
            'env_not_unique' => 'La variable de entorno :name debe ser única para este Egg.',
            'reserved_name' => 'La variable de entorno :name está protegida y no puede asignarse.',
            'bad_validation_rule' => 'La regla de validación ":rule" no es válida.',
        ],
        'importer' => [
            'json_error' => 'Error al analizar el archivo JSON: :error.',
            'file_error' => 'El archivo JSON proporcionado no es válido.',
            'invalid_json_provided' => 'El archivo JSON proporcionado no tiene un formato reconocible.',
        ],
    ],
    'subusers' => [
        'editing_self' => 'No está permitido editar tu propia cuenta de subusuario.',
        'user_is_owner' => 'No puedes añadir al propietario del servidor como subusuario.',
        'subuser_exists' => 'Un usuario con ese correo electrónico ya está asignado como subusuario.',
    ],
    'databases' => [
        'delete_has_databases' => 'No se puede eliminar un servidor de bases de datos con bases de datos activas.',
    ],
    'tasks' => [
        'chain_interval_too_long' => 'El intervalo máximo para una tarea encadenada es de 15 minutos.',
    ],
    'locations' => [
        'has_nodes' => 'No se puede eliminar una ubicación con nodos activos vinculados.',
    ],
    'users' => [
        'node_revocation_failed' => 'Error al revocar claves en <a href=":link">Nodo #:node</a>. :error',
    ],
    'deployment' => [
        'no_viable_nodes' => 'No se encontraron nodos que cumplan los requisitos para el despliegue automático.',
        'no_viable_allocations' => 'No se encontraron asignaciones que cumplan los requisitos para el despliegue automático.',
    ],
    'api' => [
        'resource_not_found' => 'El recurso solicitado no existe en este servidor.',
    ],
];
