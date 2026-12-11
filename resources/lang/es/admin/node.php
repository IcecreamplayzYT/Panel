<?php

return [
    'validation' => [
        'fqdn_not_resolvable' => 'El FQDN o la dirección IP proporcionada no resuelve a una IP válida.',
        'fqdn_required_for_ssl' => 'Se requiere un FQDN que resuelva a una IP pública para usar SSL en este nodo.',
    ],
    'notices' => [
        'allocations_added' => 'Asignaciones añadidas correctamente a este nodo.',
        'node_deleted' => 'Nodo eliminado correctamente del panel.',
        'location_required' => 'Debes tener al menos una ubicación configurada antes de añadir un nodo.',
        'node_created' => 'Nuevo nodo creado correctamente.',
        'node_updated' => 'Información del nodo actualizada.',
        'unallocated_deleted' => 'Eliminados todos los puertos sin asignar de <code>:ip</code>.',
    ],
];
