<?php

return [
    'daemon_connection_failed' => 'デーモンとの通信中に例外が発生し、HTTP/:code レスポンスコードが返されました。この例外は記録されました。',
    'node' => [
        'servers_attached' => 'ノードを削除するには、サーバーがリンクされていない必要があります。',
        'daemon_off_config_updated' => 'デーモン構成は更新されましたが、デーモン上の構成ファイルを自動更新しようとした際にエラーが発生しました。これらの変更を適用するには、デーモンの構成ファイル (config.yml) を手動で更新する必要があります。',
    ],
    'allocations' => [
        'server_using' => '現在この割り当てにサーバーが割り当てられています。割り当ては、サーバーが割り当てられていない場合にのみ削除できます。',
        'too_many_ports' => '一度に単一の範囲で1000個を超えるポートを追加することはサポートされていません。',
        'invalid_mapping' => ':port に提供されたマッピングは無効であり、処理できませんでした。',
        'cidr_out_of_range' => 'CIDR表記では /25 から /32 までのマスクのみが許可されています。',
        'port_out_of_range' => '割り当てのポートは 1024 より大きく 65535 以下である必要があります。',
    ],
    'nest' => [
        'delete_has_servers' => 'アクティブなサーバーが紐付けられているネストはパネルから削除できません。',
        'egg' => [
            'delete_has_servers' => 'アクティブなサーバーが紐付けられているEggはパネルから削除できません。',
            'invalid_copy_id' => 'スクリプトのコピー元として選択されたEggが存在しないか、それ自体がスクリプトをコピーしています。',
            'must_be_child' => 'このEggの「設定をコピー元から取得」ディレクティブは、選択されたネストの子オプションである必要があります。',
            'has_children' => 'このEggは1つ以上の他のEggの親です。このEggを削除する前にそれらのEggを削除してください。',
        ],
        'variables' => [
            'env_not_unique' => '環境変数 :name はこのEgg内で一意である必要があります。',
            'reserved_name' => '環境変数 :name は保護されており、変数に割り当てることはできません。',
            'bad_validation_rule' => '検証ルール ":rule" はこのアプリケーションの有効なルールではありません。',
        ],
        'importer' => [
            'json_error' => 'JSONファイルの解析中にエラーが発生しました: :error。',
            'file_error' => '提供されたJSONファイルは無効でした。',
            'invalid_json_provided' => '提供されたJSONファイルは認識可能な形式ではありません。',
        ],
    ],
    'subusers' => [
        'editing_self' => '自分自身のサブユーザーアカウントを編集することは許可されていません。',
        'user_is_owner' => 'サーバーオーナーをこのサーバーのサブユーザーとして追加することはできません。',
        'subuser_exists' => 'そのメールアドレスのユーザーはすでにこのサーバーのサブユーザーとして割り当てられています。',
    ],
    'databases' => [
        'delete_has_databases' => 'アクティブなデータベースがリンクされているデータベースホストサーバーは削除できません。',
    ],
    'tasks' => [
        'chain_interval_too_long' => 'チェーンされたタスクの最大間隔時間は15分です。',
    ],
    'locations' => [
        'has_nodes' => 'アクティブなノードが紐付けられているロケーションは削除できません。',
    ],
    'users' => [
        'node_revocation_failed' => '<a href=":link">ノード #:node</a> のキーの取り消しに失敗しました。:error',
    ],
    'deployment' => [
        'no_viable_nodes' => '自動デプロイメントに指定された要件を満たすノードが見つかりませんでした。',
        'no_viable_allocations' => '自動デプロイメントの要件を満たす割り当てが見つかりませんでした。',
    ],
    'api' => [
        'resource_not_found' => 'リクエストされたリソースはこのサーバーに存在しません。',
    ],
];
