<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => 'ورود ناموفق',
        'success' => 'ورود موفق',
        'password-reset' => 'بازنشانی رمز عبور',
        'reset-password' => 'درخواست بازنشانی رمز عبور',
        'checkpoint' => 'احراز هویت دو مرحله‌ای درخواست شد',
        'recovery-token' => 'استفاده از توکن بازیابی دو مرحله‌ای',
        'token' => 'تأیید چالش دو مرحله‌ای',
        'ip-blocked' => 'درخواست از آدرس IP فهرست‌نشده برای :identifier مسدود شد',
        'sftp' => [
            'fail' => 'ورود ناموفق SFTP',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'کاربر جدید :email ایجاد شد',
        ],
        'account' => [
            'email-changed' => 'ایمیل از :old به :new تغییر یافت',
            'password-changed' => 'رمز عبور تغییر یافت',
        ],
        'api-key' => [
            'create' => 'کلید API جدید :identifier ایجاد شد',
            'delete' => 'کلید API :identifier حذف شد',
        ],
        'ssh-key' => [
            'create' => 'کلید SSH :fingerprint به حساب اضافه شد',
            'delete' => 'کلید SSH :fingerprint از حساب حذف شد',
        ],
        'two-factor' => [
            'create' => 'احراز هویت دو مرحله‌ای فعال شد',
            'delete' => 'احراز هویت دو مرحله‌ای غیرفعال شد',
        ],
    ],
    'server' => [
        'reinstall' => 'سرور مجدداً نصب شد',
        'console' => [
            'command' => 'دستور ":command" روی سرور اجرا شد',
        ],
        'power' => [
            'start' => 'سرور روشن شد',
            'stop' => 'سرور متوقف شد',
            'restart' => 'سرور راه‌اندازی مجدد شد',
            'kill' => 'فرآیند سرور به اجبار بسته شد',
        ],
        'backup' => [
            'download' => 'نسخه پشتیبان :name دانلود شد',
            'delete' => 'نسخه پشتیبان :name حذف شد',
            'restore' => 'نسخه پشتیبان :name بازیابی شد (فایل‌های حذف‌شده: :truncate)',
            'restore-complete' => 'بازیابی نسخه پشتیبان :name تکمیل شد',
            'restore-failed' => 'تکمیل بازیابی نسخه پشتیبان :name ناموفق بود',
            'start' => 'پشتیبان‌گیری جدید :name آغاز شد',
            'complete' => 'نسخه پشتیبان :name به عنوان تکمیل‌شده علامت‌گذاری شد',
            'fail' => 'نسخه پشتیبان :name به عنوان ناموفق علامت‌گذاری شد',
            'lock' => 'نسخه پشتیبان :name قفل شد',
            'unlock' => 'قفل نسخه پشتیبان :name باز شد',
        ],
        'database' => [
            'create' => 'پایگاه داده جدید :name ایجاد شد',
            'rotate-password' => 'رمز عبور پایگاه داده :name تغییر یافت',
            'delete' => 'پایگاه داده :name حذف شد',
        ],
        'file' => [
            'compress_one' => ':directory:files.0 فشرده شد',
            'compress_other' => ':count فایل در :directory فشرده شد',
            'read' => 'محتوای :file مشاهده شد',
            'copy' => 'یک رونوشت از :file ایجاد شد',
            'create-directory' => 'پوشه :directory:name ایجاد شد',
            'decompress' => ':files در :directory از حالت فشرده خارج شد',
            'delete_one' => ':directory:files.0 حذف شد',
            'delete_other' => ':count فایل در :directory حذف شد',
            'download' => ':file دانلود شد',
            'pull' => 'یک فایل از راه دور از :url به :directory دانلود شد',
            'rename_one' => 'نام :directory:files.0.from به :directory:files.0.to تغییر یافت',
            'rename_other' => 'نام :count فایل در :directory تغییر یافت',
            'write' => 'محتوای جدید در :file نوشته شد',
            'upload' => 'بارگذاری فایل آغاز شد',
            'uploaded' => ':directory:file بارگذاری شد',
        ],
        'sftp' => [
            'denied' => 'دسترسی SFTP به دلیل نداشتن مجوز مسدود شد',
            'create_one' => ':files.0 ایجاد شد',
            'create_other' => ':count فایل جدید ایجاد شد',
            'write_one' => 'محتوای :files.0 ویرایش شد',
            'write_other' => 'محتوای :count فایل ویرایش شد',
            'delete_one' => ':files.0 حذف شد',
            'delete_other' => ':count فایل حذف شد',
            'create-directory_one' => 'پوشه :files.0 ایجاد شد',
            'create-directory_other' => ':count پوشه ایجاد شد',
            'rename_one' => 'نام :files.0.from به :files.0.to تغییر یافت',
            'rename_other' => ':count فایل تغییر نام یا جابه‌جا شد',
        ],
        'allocation' => [
            'create' => ':allocation به سرور اضافه شد',
            'notes' => 'یادداشت‌های :allocation از ":old" به ":new" به‌روزرسانی شد',
            'primary' => ':allocation به عنوان تخصیص اصلی سرور تنظیم شد',
            'delete' => 'تخصیص :allocation حذف شد',
        ],
        'schedule' => [
            'create' => 'زمان‌بندی :name ایجاد شد',
            'update' => 'زمان‌بندی :name به‌روزرسانی شد',
            'execute' => 'زمان‌بندی :name به‌صورت دستی اجرا شد',
            'delete' => 'زمان‌بندی :name حذف شد',
        ],
        'task' => [
            'create' => 'وظیفه جدید ":action" برای زمان‌بندی :name ایجاد شد',
            'update' => 'وظیفه ":action" برای زمان‌بندی :name به‌روزرسانی شد',
            'delete' => 'یک وظیفه از زمان‌بندی :name حذف شد',
        ],
        'settings' => [
            'rename' => 'نام سرور از :old به :new تغییر یافت',
            'description' => 'توضیحات سرور از :old به :new تغییر یافت',
        ],
        'startup' => [
            'edit' => 'متغیر :variable از ":old" به ":new" تغییر یافت',
            'image' => 'ایمیج Docker سرور از :old به :new به‌روزرسانی شد',
        ],
        'subuser' => [
            'create' => ':email به عنوان کاربر فرعی اضافه شد',
            'update' => 'مجوزهای کاربر فرعی برای :email به‌روزرسانی شد',
            'delete' => ':email به عنوان کاربر فرعی حذف شد',
        ],
    ],
];
