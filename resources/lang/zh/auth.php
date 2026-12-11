<?php

return [
    'sign_in' => '登录',
    'go_to_login' => '前往登录',
    'failed' => '找不到与这些凭据匹配的账户。',

    'forgot_password' => [
        'label' => '忘记密码？',
        'label_help' => '输入您的账户电子邮件地址以接收重置密码的说明。',
        'button' => '恢复账户',
    ],

    'reset_password' => [
        'button' => '重置并登录',
    ],

    'two_factor' => [
        'label' => '两步验证令牌',
        'label_help' => '此账户需要第二层身份验证才能继续。请输入您设备生成的验证码以完成登录。',
        'checkpoint_failed' => '两步验证令牌无效。',
    ],

    'throttle' => '登录尝试次数过多。请在 :seconds 秒后重试。',
    'password_requirements' => '密码长度必须至少为 8 个字符，且应为此站点唯一密码。',
    '2fa_must_be_enabled' => '管理员要求您的账户必须启用两步验证才能使用面板。',
];
