<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => 'لاگ ان ناکام رہا',
        'success' => 'لاگ ان ہو گیا',
        'password-reset' => 'پاس ورڈ ری سیٹ',
        'reset-password' => 'پاس ورڈ ری سیٹ کی درخواست کی گئی',
        'checkpoint' => 'دو عنصری توثیق کی درخواست کی گئی',
        'recovery-token' => 'دو عنصری ریکوری ٹوکن استعمال کیا گیا',
        'token' => 'دو عنصری چیلنج حل کیا گیا',
        'ip-blocked' => ':identifier کے لیے غیر فہرست شدہ IP پتے سے درخواست بلاک کی گئی',
        'sftp' => [
            'fail' => 'SFTP لاگ ان ناکام رہا',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'نیا صارف :email بنایا گیا',
        ],
        'account' => [
            'email-changed' => 'ای میل :old سے :new میں تبدیل کیا گیا',
            'password-changed' => 'پاس ورڈ تبدیل کیا گیا',
        ],
        'api-key' => [
            'create' => 'نئی API کلید :identifier بنائی گئی',
            'delete' => 'API کلید :identifier حذف کی گئی',
        ],
        'ssh-key' => [
            'create' => 'اکاؤنٹ میں SSH کلید :fingerprint شامل کی گئی',
            'delete' => 'اکاؤنٹ سے SSH کلید :fingerprint ہٹائی گئی',
        ],
        'two-factor' => [
            'create' => 'دو عنصری توثیق فعال کی گئی',
            'delete' => 'دو عنصری توثیق غیر فعال کی گئی',
        ],
    ],
    'server' => [
        'reinstall' => 'سرور دوبارہ انسٹال کیا گیا',
        'console' => [
            'command' => 'سرور پر ":command" چلایا گیا',
        ],
        'power' => [
            'start' => 'سرور شروع کیا گیا',
            'stop' => 'سرور بند کیا گیا',
            'restart' => 'سرور دوبارہ شروع کیا گیا',
            'kill' => 'سرور کا عمل جبری طور پر ختم کیا گیا',
        ],
        'backup' => [
            'download' => 'بیک اپ :name ڈاؤن لوڈ کیا گیا',
            'delete' => 'بیک اپ :name حذف کیا گیا',
            'restore' => 'بیک اپ :name بحال کیا گیا (حذف شدہ فائلیں: :truncate)',
            'restore-complete' => 'بیک اپ :name کی بحالی مکمل ہو گئی',
            'restore-failed' => 'بیک اپ :name کی بحالی مکمل کرنے میں ناکامی',
            'start' => 'نیا بیک اپ :name شروع کیا گیا',
            'complete' => 'بیک اپ :name کو مکمل کے طور پر نشان زد کیا گیا',
            'fail' => 'بیک اپ :name کو ناکام کے طور پر نشان زد کیا گیا',
            'lock' => 'بیک اپ :name لاک کیا گیا',
            'unlock' => 'بیک اپ :name ان لاک کیا گیا',
        ],
        'database' => [
            'create' => 'نیا ڈیٹا بیس :name بنایا گیا',
            'rotate-password' => 'ڈیٹا بیس :name کا پاس ورڈ تبدیل کیا گیا',
            'delete' => 'ڈیٹا بیس :name حذف کیا گیا',
        ],
        'file' => [
            'compress_one' => ':directory:files.0 کو کمپریس کیا گیا',
            'compress_other' => ':directory میں :count فائلیں کمپریس کی گئیں',
            'read' => ':file کے مندرجات دیکھے گئے',
            'copy' => ':file کی کاپی بنائی گئی',
            'create-directory' => 'ڈائریکٹری :directory:name بنائی گئی',
            'decompress' => ':directory میں :files کو ڈی کمپریس کیا گیا',
            'delete_one' => ':directory:files.0 حذف کی گئی',
            'delete_other' => ':directory میں :count فائلیں حذف کی گئیں',
            'download' => ':file ڈاؤن لوڈ کی گئی',
            'pull' => ':url سے :directory میں ریموٹ فائل ڈاؤن لوڈ کی گئی',
            'rename_one' => ':directory:files.0.from کا نام بدل کر :directory:files.0.to رکھا گیا',
            'rename_other' => ':directory میں :count فائلوں کا نام بدلا گیا',
            'write' => ':file میں نیا مواد لکھا گیا',
            'upload' => 'فائل اپ لوڈ شروع کی گئی',
            'uploaded' => ':directory:file اپ لوڈ کی گئی',
        ],
        'sftp' => [
            'denied' => 'اجازتوں کی وجہ سے SFTP رسائی بلاک کر دی گئی',
            'create_one' => ':files.0 بنائی گئی',
            'create_other' => ':count نئی فائلیں بنائی گئیں',
            'write_one' => ':files.0 کے مندرجات میں ترمیم کی گئی',
            'write_other' => ':count فائلوں کے مندرجات میں ترمیم کی گئی',
            'delete_one' => ':files.0 حذف کی گئی',
            'delete_other' => ':count فائلیں حذف کی گئیں',
            'create-directory_one' => 'ڈائریکٹری :files.0 بنائی گئی',
            'create-directory_other' => ':count ڈائریکٹریاں بنائی گئیں',
            'rename_one' => ':files.0.from کا نام بدل کر :files.0.to رکھا گیا',
            'rename_other' => ':count فائلوں کا نام بدلا یا منتقل کیا گیا',
        ],
        'allocation' => [
            'create' => 'سرور میں :allocation شامل کیا گیا',
            'notes' => ':allocation کے نوٹس ":old" سے ":new" میں اپ ڈیٹ کیے گئے',
            'primary' => ':allocation کو بنیادی سرور ایلوکیشن کے طور پر سیٹ کیا گیا',
            'delete' => 'ایلوکیشن :allocation حذف کی گئی',
        ],
        'schedule' => [
            'create' => 'شیڈول :name بنایا گیا',
            'update' => 'شیڈول :name اپ ڈیٹ کیا گیا',
            'execute' => 'شیڈول :name دستی طور پر چلایا گیا',
            'delete' => 'شیڈول :name حذف کیا گیا',
        ],
        'task' => [
            'create' => ':name شیڈول کے لیے نیا ":action" کام بنایا گیا',
            'update' => ':name شیڈول کے لیے ":action" کام اپ ڈیٹ کیا گیا',
            'delete' => ':name شیڈول کے لیے ایک کام حذف کیا گیا',
        ],
        'settings' => [
            'rename' => 'سرور کا نام :old سے بدل کر :new رکھا گیا',
            'description' => 'سرور کی تفصیل :old سے بدل کر :new کی گئی',
        ],
        'startup' => [
            'edit' => 'متغیر :variable کو ":old" سے ":new" میں تبدیل کیا گیا',
            'image' => 'سرور کے لیے Docker امیج :old سے :new میں اپ ڈیٹ کی گئی',
        ],
        'subuser' => [
            'create' => ':email کو بطور ذیلی صارف شامل کیا گیا',
            'update' => ':email کے لیے ذیلی صارف کی اجازتیں اپ ڈیٹ کی گئیں',
            'delete' => ':email کو بطور ذیلی صارف ہٹا دیا گیا',
        ],
    ],
];
