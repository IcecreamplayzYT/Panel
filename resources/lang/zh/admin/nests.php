<?php

return [
    'notices' => [
        'created' => '已成功创建新嵌套（Nest）：:name。',
        'deleted' => '已成功从面板中删除请求的嵌套。',
        'updated' => '已成功更新嵌套配置选项。',
    ],
    'eggs' => [
        'notices' => [
            'imported' => '已成功导入此 Egg 及其关联变量。',
            'updated_via_import' => '已使用提供的文件更新此 Egg。',
            'deleted' => '已成功从面板中删除请求的 Egg。',
            'updated' => 'Egg 配置已成功更新。',
            'script_updated' => 'Egg 安装脚本已更新，将在安装服务器时运行。',
            'egg_created' => '已成功创建新的 Egg。您需要重启任何正在运行的守护进程以应用此新 Egg。',
        ],
    ],
    'variables' => [
        'notices' => [
            'variable_deleted' => '变量 ":variable" 已被删除，服务器重建后将不再可用。',
            'variable_updated' => '变量 ":variable" 已更新。您需要重建使用此变量的任何服务器以应用更改。',
            'variable_created' => '已成功创建新变量并分配给此 Egg。',
        ],
    ],
];
