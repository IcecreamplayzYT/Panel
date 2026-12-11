<?php

return [
    'validation' => [
        'fqdn_not_resolvable' => '提供的 FQDN 或 IP 地址无法解析为有效的 IP 地址。',
        'fqdn_required_for_ssl' => '必须提供可解析为公网 IP 地址的完全限定域名（FQDN），才能为此节点使用 SSL。',
    ],
    'notices' => [
        'allocations_added' => '已成功向此节点添加端口分配。',
        'node_deleted' => '节点已成功从面板中移除。',
        'location_required' => '在向此面板添加节点之前，您必须至少配置一个位置。',
        'node_created' => '已成功创建新节点。您可以通过访问“配置”选项卡自动配置此机器上的守护进程。在添加任何服务器之前，您必须先至少分配一个 IP 地址和端口。',
        'node_updated' => '节点信息已更新。如果更改了任何守护进程设置，您需要重启它才能使这些更改生效。',
        'unallocated_deleted' => '已删除 <code>:ip</code> 的所有未分配端口。',
    ],
];
