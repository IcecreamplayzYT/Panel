<?php

return [
    'exceptions' => [
        'no_new_default_allocation' => '您正在尝试删除此服务器的默认分配，但没有可用的备用分配。',
        'marked_as_failed' => '此服务器已被标记为上次安装失败。在此状态下无法切换当前状态。',
        'skipping_install_script' => '此服务器配置为跳过其 Egg 的安装脚本。在禁用该设置之前，无法进行重新安装。',
        'bad_variable' => '变量 :name 存在验证错误。',
        'daemon_exception' => '尝试与守护进程通信时发生异常，返回 HTTP/:code 响应代码。此异常已被记录。（请求 ID：:request_id）',
        'default_allocation_not_found' => '在此服务器的分配中找不到请求的默认分配。',
    ],
    'alerts' => [
        'startup_changed' => '此服务器的启动配置已更新。如果更改了此服务器的嵌套或 Egg，现在将进行重新安装。',
        'server_deleted' => '服务器已成功从系统中删除。',
        'server_created' => '服务器已在面板上成功创建。请等待几分钟让守护进程完成此服务器的安装。',
        'build_updated' => '此服务器的构建详情已更新。某些更改可能需要重启才能生效。',
        'suspension_toggled' => '服务器暂停状态已更改为 :status。',
        'rebuild_on_boot' => '此服务器已被标记为需要重建 Docker 容器。这将在下次启动服务器时发生。',
        'install_toggled' => '此服务器的安装状态已切换。',
        'server_reinstalled' => '此服务器已排队等待重新安装，现在开始。',
        'details_updated' => '服务器详情已成功更新。',
        'docker_image_updated' => '已成功更改此服务器使用的默认 Docker 镜像。需要重启才能应用此更改。',
        'node_required' => '在向此面板添加服务器之前，您必须至少配置一个节点。',
        'transfer_nodes_required' => '在传输服务器之前，您必须至少配置两个节点。',
        'transfer_started' => '服务器传输已开始。',
        'transfer_not_viable' => '您选择的节点没有足够的可用磁盘空间或内存来容纳此服务器。',
    ],
];
