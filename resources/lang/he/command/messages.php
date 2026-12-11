<?php

return [
    'location' => [
        'no_location_found' => 'לא ניתן לאתר רשומה התואמת לקוד הקצר שסופק.',
        'ask_short' => 'קוד קצר של המיקום',
        'ask_long' => 'תיאור המיקום',
        'created' => 'מיקום חדש (:name) נוצר בהצלחה עם מזהה :id.',
        'deleted' => 'המיקום המבוקש נמחק בהצלחה.',
    ],
    'user' => [
        'search_users' => 'הזן שם משתמש, מזהה משתמש או כתובת אימייל',
        'select_search_user' => 'מזהה המשתמש למחיקה (הזן \'0\' לחיפוש מחדש)',
        'deleted' => 'המשתמש נמחק בהצלחה מלוח הבקרה.',
        'confirm_delete' => 'האם אתה בטוח שברצונך למחוק משתמש זה מלוח הבקרה?',
        'no_users_found' => 'לא נמצאו משתמשים עבור מונח החיפוש שסופק.',
        'multiple_found' => 'נמצאו מספר חשבונות עבור המשתמש שסופק, לא ניתן למחוק משתמש עקב הדגל --no-interaction.',
        'ask_admin' => 'האם משתמש זה הוא מנהל מערכת?',
        'ask_email' => 'כתובת אימייל',
        'ask_username' => 'שם משתמש',
        'ask_name_first' => 'שם פרטי',
        'ask_name_last' => 'שם משפחה',
        'ask_password' => 'סיסמה',
        'ask_password_tip' => 'אם ברצונך ליצור חשבון עם סיסמה אקראית שתישלח למשתמש באימייל, הרץ פקודה זו שוב (CTRL+C) והעבר את הדגל `--no-password`.',
        'ask_password_help' => 'הסיסמה חייבת להכיל לפחות 8 תווים ולכלול לפחות אות גדולה אחת ומספר אחד.',
        '2fa_help_text' => [
            'פקודה זו תשבית אימות דו-שלבי עבור חשבון משתמש אם הוא מופעל. יש להשתמש בה רק כפקודת שחזור חשבון אם המשתמש נעול מחוץ לחשבונו.',
            'אם לא לזה התכוונת, לחץ על CTRL+C כדי לצאת מתהליך זה.',
        ],
        '2fa_disabled' => 'אימות דו-שלבי הושבת עבור :email.',
    ],
    'schedule' => [
        'output_line' => 'שולח משימה עבור המשימה הראשונה ב-`:schedule` (:hash).',
    ],
    'maintenance' => [
        'deleting_service_backup' => 'מוחק קובץ גיבוי שירות :file.',
    ],
    'server' => [
        'rebuild_failed' => 'בקשת הבנייה מחדש עבור ":name" (#:id) בצומת ":node" נכשלה עם שגיאה: :message',
        'reinstall' => [
            'failed' => 'בקשת ההתקנה מחדש עבור ":name" (#:id) בצומת ":node" נכשלה עם שגיאה: :message',
            'confirm' => 'אתה עומד לבצע התקנה מחדש על קבוצת שרתים. האם ברצונך להמשיך?',
        ],
        'power' => [
            'confirm' => 'אתה עומד לבצע פעולת :action על :count שרתים. האם ברצונך להמשיך?',
            'action_failed' => 'בקשת פעולת החשמל עבור ":name" (#:id) בצומת ":node" נכשלה עם שגיאה: :message',
        ],
    ],
    'environment' => [
        'mail' => [
            'ask_smtp_host' => 'שרת SMTP (למשל smtp.gmail.com)',
            'ask_smtp_port' => 'פורט SMTP',
            'ask_smtp_username' => 'שם משתמש SMTP',
            'ask_smtp_password' => 'סיסמת SMTP',
            'ask_mailgun_domain' => 'דומיין Mailgun',
            'ask_mailgun_endpoint' => 'נקודת קצה Mailgun',
            'ask_mailgun_secret' => 'מפתח סודי Mailgun',
            'ask_mandrill_secret' => 'מפתח סודי Mandrill',
            'ask_postmark_username' => 'מפתח API של Postmark',
            'ask_driver' => 'באיזה מנהל התקן להשתמש לשליחת אימיילים?',
            'ask_mail_from' => 'כתובת האימייל שממנה יישלחו האימיילים',
            'ask_mail_name' => 'השם שיוצג כשולח האימיילים',
            'ask_encryption' => 'שיטת ההצפנה לשימוש',
        ],
    ],
];
