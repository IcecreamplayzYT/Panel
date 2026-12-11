<?php

return [
    'location' => [
        'no_location_found' => '指定されたショートコードに一致するレコードが見つかりませんでした。',
        'ask_short' => 'ロケーションショートコード',
        'ask_long' => 'ロケーションの説明',
        'created' => '新しいロケーション (:name) を ID :id で正常に作成しました。',
        'deleted' => 'リクエストされたロケーションを正常に削除しました。',
    ],
    'user' => [
        'search_users' => 'ユーザー名、ユーザーID、またはメールアドレスを入力してください',
        'select_search_user' => '削除するユーザーのID（再検索するには \'0\' を入力）',
        'deleted' => 'ユーザーがパネルから正常に削除されました。',
        'confirm_delete' => 'このユーザーをパネルから削除してもよろしいですか？',
        'no_users_found' => '指定された検索語句に一致するユーザーが見つかりませんでした。',
        'multiple_found' => '指定されたユーザーに一致する複数のアカウントが見つかりました。--no-interaction フラグが指定されているためユーザーを削除できません。',
        'ask_admin' => 'このユーザーは管理者ですか？',
        'ask_email' => 'メールアドレス',
        'ask_username' => 'ユーザー名',
        'ask_name_first' => '名',
        'ask_name_last' => '姓',
        'ask_password' => 'パスワード',
        'ask_password_tip' => 'ランダムなパスワードをユーザーにメール送信してアカウントを作成したい場合は、このコマンドを再実行し (CTRL+C)、`--no-password` フラグを渡してください。',
        'ask_password_help' => 'パスワードは8文字以上で、少なくとも1つの大文字と数字を含む必要があります。',
        '2fa_help_text' => [
            'このコマンドは、ユーザーアカウントで2要素認証が有効になっている場合に無効にします。これは、ユーザーがアカウントからロックアウトされた場合のアカウント回復コマンドとしてのみ使用してください。',
            'これが意図した操作でない場合は、CTRL+C を押してこのプロセスを終了してください。',
        ],
        '2fa_disabled' => ':email の2要素認証が無効になりました。',
    ],
    'schedule' => [
        'output_line' => '`:schedule` (:hash) の最初のタスクのジョブをディスパッチしています。',
    ],
    'maintenance' => [
        'deleting_service_backup' => 'サービスバックアップファイル :file を削除しています。',
    ],
    'server' => [
        'rebuild_failed' => 'ノード ":node" 上の ":name" (#:id) の再構築リクエストがエラーで失敗しました: :message',
        'reinstall' => [
            'failed' => 'ノード ":node" 上の ":name" (#:id) の再インストールリクエストがエラーで失敗しました: :message',
            'confirm' => 'サーバーグループに対して再インストールを実行しようとしています。続行しますか？',
        ],
        'power' => [
            'confirm' => ':count 台のサーバーに対して :action を実行しようとしています。続行しますか？',
            'action_failed' => 'ノード ":node" 上の ":name" (#:id) の電源アクションリクエストがエラーで失敗しました: :message',
        ],
    ],
    'environment' => [
        'mail' => [
            'ask_smtp_host' => 'SMTPホスト (例: smtp.gmail.com)',
            'ask_smtp_port' => 'SMTPポート',
            'ask_smtp_username' => 'SMTPユーザー名',
            'ask_smtp_password' => 'SMTPパスワード',
            'ask_mailgun_domain' => 'Mailgunドメイン',
            'ask_mailgun_endpoint' => 'Mailgunエンドポイント',
            'ask_mailgun_secret' => 'Mailgunシークレット',
            'ask_mandrill_secret' => 'Mandrillシークレット',
            'ask_postmark_username' => 'Postmark APIキー',
            'ask_driver' => 'メール送信にどのドライバーを使用しますか？',
            'ask_mail_from' => 'メールの送信元アドレス',
            'ask_mail_name' => 'メールの送信元表示名',
            'ask_encryption' => '使用する暗号化方式',
        ],
    ],
];
