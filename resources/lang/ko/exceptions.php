<?php

return [
    'daemon_connection_failed' => '데몬과 통신하는 중 예외가 발생하여 HTTP/:code 응답 코드가 반환되었습니다. 이 예외는 기록되었습니다.',
    'node' => [
        'servers_attached' => '노드를 삭제하려면 연결된 서버가 없어야 합니다.',
        'daemon_off_config_updated' => '데몬 구성이 업데이트되었으나, 데몬의 구성 파일을 자동으로 업데이트하는 중 오류가 발생했습니다. 변경 사항을 적용하려면 데몬의 구성 파일(config.yml)을 수동으로 업데이트해야 합니다.',
    ],
    'allocations' => [
        'server_using' => '현재 이 할당에 서버가 지정되어 있습니다. 할당은 지정된 서버가 없을 때만 삭제할 수 있습니다.',
        'too_many_ports' => '한 번에 1000개 이상의 포트를 단일 범위에 추가할 수 없습니다.',
        'invalid_mapping' => ':port에 제공된 매핑이 유효하지 않아 처리할 수 없습니다.',
        'cidr_out_of_range' => 'CIDR 표기법은 /25에서 /32 사이의 마스크만 허용합니다.',
        'port_out_of_range' => '할당의 포트는 1024보다 크고 65535 이하여야 합니다.',
    ],
    'nest' => [
        'delete_has_servers' => '활성 서버가 연결된 네스트는 패널에서 삭제할 수 없습니다.',
        'egg' => [
            'delete_has_servers' => '활성 서버가 연결된 에그는 패널에서 삭제할 수 없습니다.',
            'invalid_copy_id' => '스크립트를 복사하기 위해 선택한 에그가 존재하지 않거나, 해당 에그 자체가 다른 스크립트를 복사하고 있습니다.',
            'must_be_child' => '이 에그의 "설정 복사 대상" 지시문은 선택한 네스트의 하위 옵션이어야 합니다.',
            'has_children' => '이 에그는 하나 이상의 다른 에그의 상위 항목입니다. 이 에그를 삭제하기 전에 해당 에그들을 먼저 삭제하세요.',
        ],
        'variables' => [
            'env_not_unique' => '환경 변수 :name은(는) 이 에그 내에서 고유해야 합니다.',
            'reserved_name' => '환경 변수 :name은(는) 보호되어 있어 변수로 지정할 수 없습니다.',
            'bad_validation_rule' => '유효성 검사 규칙 ":rule"은(는) 이 애플리케이션에 유효한 규칙이 아닙니다.',
        ],
        'importer' => [
            'json_error' => 'JSON 파일을 구문 분석하는 중 오류가 발생했습니다: :error.',
            'file_error' => '제공된 JSON 파일이 유효하지 않습니다.',
            'invalid_json_provided' => '제공된 JSON 파일은 인식할 수 없는 형식입니다.',
        ],
    ],
    'subusers' => [
        'editing_self' => '자신의 하위 사용자 계정을 편집하는 것은 허용되지 않습니다.',
        'user_is_owner' => '서버 소유자를 이 서버의 하위 사용자로 추가할 수 없습니다.',
        'subuser_exists' => '해당 이메일 주소를 가진 사용자가 이미 이 서버의 하위 사용자로 지정되어 있습니다.',
    ],
    'databases' => [
        'delete_has_databases' => '활성 데이터베이스가 연결된 데이터베이스 호스트 서버는 삭제할 수 없습니다.',
    ],
    'tasks' => [
        'chain_interval_too_long' => '연결된 작업의 최대 간격 시간은 15분입니다.',
    ],
    'locations' => [
        'has_nodes' => '활성 노드가 연결된 위치는 삭제할 수 없습니다.',
    ],
    'users' => [
        'node_revocation_failed' => '<a href=":link">노드 #:node</a>에서 키를 폐기하지 못했습니다. :error',
    ],
    'deployment' => [
        'no_viable_nodes' => '자동 배포에 지정된 요구 사항을 충족하는 노드를 찾을 수 없습니다.',
        'no_viable_allocations' => '자동 배포 요구 사항을 충족하는 할당을 찾을 수 없습니다.',
    ],
    'api' => [
        'resource_not_found' => '요청한 리소스가 이 서버에 존재하지 않습니다.',
    ],
];
