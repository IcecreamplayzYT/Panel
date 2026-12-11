<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => 'فشل تسجيل الدخول',
        'success' => 'تم تسجيل الدخول',
        'password-reset' => 'تمت إعادة تعيين كلمة المرور',
        'reset-password' => 'تم طلب إعادة تعيين كلمة المرور',
        'checkpoint' => 'تم طلب المصادقة الثنائية',
        'recovery-token' => 'تم استخدام رمز استرداد المصادقة الثنائية',
        'token' => 'تم اجتياز تحدي المصادقة الثنائية',
        'ip-blocked' => 'تم حظر طلب من عنوان IP غير مدرج لـ :identifier',
        'sftp' => [
            'fail' => 'فشل تسجيل الدخول عبر SFTP',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'تم إنشاء مستخدم جديد :email',
        ],
        'account' => [
            'email-changed' => 'تم تغيير البريد الإلكتروني من :old إلى :new',
            'password-changed' => 'تم تغيير كلمة المرور',
        ],
        'api-key' => [
            'create' => 'تم إنشاء مفتاح API جديد :identifier',
            'delete' => 'تم حذف مفتاح API :identifier',
        ],
        'ssh-key' => [
            'create' => 'تمت إضافة مفتاح SSH :fingerprint إلى الحساب',
            'delete' => 'تمت إزالة مفتاح SSH :fingerprint من الحساب',
        ],
        'two-factor' => [
            'create' => 'تم تفعيل المصادقة الثنائية',
            'delete' => 'تم تعطيل المصادقة الثنائية',
        ],
    ],
    'server' => [
        'reinstall' => 'تمت إعادة تثبيت الخادم',
        'console' => [
            'command' => 'تم تنفيذ ":command" على الخادم',
        ],
        'power' => [
            'start' => 'تم تشغيل الخادم',
            'stop' => 'تم إيقاف الخادم',
            'restart' => 'تمت إعادة تشغيل الخادم',
            'kill' => 'تم إنهاء عملية الخادم قسراً',
        ],
        'backup' => [
            'download' => 'تم تنزيل النسخة الاحتياطية :name',
            'delete' => 'تم حذف النسخة الاحتياطية :name',
            'restore' => 'تمت استعادة النسخة الاحتياطية :name (الملفات المحذوفة: :truncate)',
            'restore-complete' => 'اكتملت استعادة النسخة الاحتياطية :name',
            'restore-failed' => 'فشل إكمال استعادة النسخة الاحتياطية :name',
            'start' => 'تم بدء نسخة احتياطية جديدة :name',
            'complete' => 'تم وضع علامة مكتمل على النسخة الاحتياطية :name',
            'fail' => 'تم وضع علامة فشل على النسخة الاحتياطية :name',
            'lock' => 'تم قفل النسخة الاحتياطية :name',
            'unlock' => 'تم إلغاء قفل النسخة الاحتياطية :name',
        ],
        'database' => [
            'create' => 'تم إنشاء قاعدة بيانات جديدة :name',
            'rotate-password' => 'تم تدوير كلمة المرور لقاعدة البيانات :name',
            'delete' => 'تم حذف قاعدة البيانات :name',
        ],
        'file' => [
            'compress_one' => 'تم ضغط :directory:files.0',
            'compress_other' => 'تم ضغط :count ملفات في :directory',
            'read' => 'تم عرض محتويات :file',
            'copy' => 'تم إنشاء نسخة من :file',
            'create-directory' => 'تم إنشاء المجلد :directory:name',
            'decompress' => 'تم فك ضغط :files في :directory',
            'delete_one' => 'تم حذف :directory:files.0',
            'delete_other' => 'تم حذف :count ملفات في :directory',
            'download' => 'تم تنزيل :file',
            'pull' => 'تم تنزيل ملف بعيد من :url إلى :directory',
            'rename_one' => 'تمت إعادة تسمية :directory:files.0.from إلى :directory:files.0.to',
            'rename_other' => 'تمت إعادة تسمية :count ملفات في :directory',
            'write' => 'تمت كتابة محتوى جديد إلى :file',
            'upload' => 'بدأ رفع ملف',
            'uploaded' => 'تم رفع :directory:file',
        ],
        'sftp' => [
            'denied' => 'تم حظر الوصول عبر SFTP بسبب الصلاحيات',
            'create_one' => 'تم إنشاء :files.0',
            'create_other' => 'تم إنشاء :count ملفات جديدة',
            'write_one' => 'تم تعديل محتويات :files.0',
            'write_other' => 'تم تعديل محتويات :count ملفات',
            'delete_one' => 'تم حذف :files.0',
            'delete_other' => 'تم حذف :count ملفات',
            'create-directory_one' => 'تم إنشاء المجلد :files.0',
            'create-directory_other' => 'تم إنشاء :count مجلدات',
            'rename_one' => 'تمت إعادة تسمية :files.0.from إلى :files.0.to',
            'rename_other' => 'تمت إعادة تسمية أو نقل :count ملفات',
        ],
        'allocation' => [
            'create' => 'تمت إضافة :allocation إلى الخادم',
            'notes' => 'تم تحديث الملاحظات لـ :allocation من ":old" إلى ":new"',
            'primary' => 'تم تعيين :allocation كتخصيص أساسي للخادم',
            'delete' => 'تم حذف التخصيص :allocation',
        ],
        'schedule' => [
            'create' => 'تم إنشاء الجدول :name',
            'update' => 'تم تحديث الجدول :name',
            'execute' => 'تم تنفيذ الجدول :name يدوياً',
            'delete' => 'تم حذف الجدول :name',
        ],
        'task' => [
            'create' => 'تم إنشاء مهمة ":action" جديدة للجدول :name',
            'update' => 'تم تحديث مهمة ":action" للجدول :name',
            'delete' => 'تم حذف مهمة للجدول :name',
        ],
        'settings' => [
            'rename' => 'تمت إعادة تسمية الخادم من :old إلى :new',
            'description' => 'تم تغيير وصف الخادم من :old إلى :new',
        ],
        'startup' => [
            'edit' => 'تم تغيير المتغير :variable من ":old" إلى ":new"',
            'image' => 'تم تحديث صورة Docker للخادم من :old إلى :new',
        ],
        'subuser' => [
            'create' => 'تمت إضافة :email كمستخدم فرعي',
            'update' => 'تم تحديث صلاحيات المستخدم الفرعي لـ :email',
            'delete' => 'تمت إزالة :email كمستخدم فرعي',
        ],
    ],
];
