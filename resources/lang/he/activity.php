<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => 'התחברות נכשלה',
        'success' => 'התחבר למערכת',
        'password-reset' => 'איפוס סיסמה',
        'reset-password' => 'ביקש איפוס סיסמה',
        'checkpoint' => 'התבקש אימות דו-שלבי',
        'recovery-token' => 'השתמש באסימון שחזור דו-שלבי',
        'token' => 'פתר אתגר אימות דו-שלבי',
        'ip-blocked' => 'נחסמה בקשה מכתובת IP לא רשומה עבור :identifier',
        'sftp' => [
            'fail' => 'התחברות SFTP נכשלה',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'נוצר משתמש חדש :email',
        ],
        'account' => [
            'email-changed' => 'כתובת האימייל שונתה מ-:old ל-:new',
            'password-changed' => 'הסיסמה שונתה',
        ],
        'api-key' => [
            'create' => 'נוצר מפתח API חדש :identifier',
            'delete' => 'נמחק מפתח API :identifier',
        ],
        'ssh-key' => [
            'create' => 'נוסף מפתח SSH :fingerprint לחשבון',
            'delete' => 'הוסר מפתח SSH :fingerprint מהחשבון',
        ],
        'two-factor' => [
            'create' => 'הופעל אימות דו-שלבי',
            'delete' => 'הושבת אימות דו-שלבי',
        ],
    ],
    'server' => [
        'reinstall' => 'השרת הותקן מחדש',
        'console' => [
            'command' => 'הריץ ":command" בשרת',
        ],
        'power' => [
            'start' => 'הפעיל את השרת',
            'stop' => 'עצר את השרת',
            'restart' => 'הפעיל מחדש את השרת',
            'kill' => 'סיים בכוח את תהליך השרת',
        ],
        'backup' => [
            'download' => 'הוריד את הגיבוי :name',
            'delete' => 'מחק את הגיבוי :name',
            'restore' => 'שחזר את הגיבוי :name (קבצים שנמחקו: :truncate)',
            'restore-complete' => 'הושלם שחזור הגיבוי :name',
            'restore-failed' => 'נכשלה השלמת שחזור הגיבוי :name',
            'start' => 'התחיל גיבוי חדש :name',
            'complete' => 'סימן את הגיבוי :name כהושלם',
            'fail' => 'סימן את הגיבוי :name כנכשל',
            'lock' => 'נעל את הגיבוי :name',
            'unlock' => 'ביטל נעילה של הגיבוי :name',
        ],
        'database' => [
            'create' => 'נוצר מסד נתונים חדש :name',
            'rotate-password' => 'הוחלפה סיסמה למסד הנתונים :name',
            'delete' => 'נמחק מסד הנתונים :name',
        ],
        'file' => [
            'compress_one' => 'דחס את :directory:files.0',
            'compress_other' => 'דחס :count קבצים ב-:directory',
            'read' => 'צפה בתוכן של :file',
            'copy' => 'יצר עותק של :file',
            'create-directory' => 'יצר תיקייה :directory:name',
            'decompress' => 'חילץ את :files ב-:directory',
            'delete_one' => 'מחק את :directory:files.0',
            'delete_other' => 'מחק :count קבצים ב-:directory',
            'download' => 'הוריד את :file',
            'pull' => 'הוריד קובץ מרוחק מ-:url אל :directory',
            'rename_one' => 'שינה שם מ-:directory:files.0.from ל-:directory:files.0.to',
            'rename_other' => 'שינה שם ל-:count קבצים ב-:directory',
            'write' => 'כתב תוכן חדש אל :file',
            'upload' => 'התחיל העלאת קובץ',
            'uploaded' => 'העלה את :directory:file',
        ],
        'sftp' => [
            'denied' => 'נחסמה גישת SFTP עקב הרשאות',
            'create_one' => 'יצר את :files.0',
            'create_other' => 'יצר :count קבצים חדשים',
            'write_one' => 'שינה את התוכן של :files.0',
            'write_other' => 'שינה את התוכן של :count קבצים',
            'delete_one' => 'מחק את :files.0',
            'delete_other' => 'מחק :count קבצים',
            'create-directory_one' => 'יצר את התיקייה :files.0',
            'create-directory_other' => 'יצר :count תיקיות',
            'rename_one' => 'שינה שם מ-:files.0.from ל-:files.0.to',
            'rename_other' => 'שינה שם או העביר :count קבצים',
        ],
        'allocation' => [
            'create' => 'הוסיף את :allocation לשרת',
            'notes' => 'עדכן את ההערות עבור :allocation מ-":old" ל-":new"',
            'primary' => 'הגדיר את :allocation כהקצאה הראשית של השרת',
            'delete' => 'מחק את ההקצאה :allocation',
        ],
        'schedule' => [
            'create' => 'יצר את לוח הזמנים :name',
            'update' => 'עדכן את לוח הזמנים :name',
            'execute' => 'הריץ ידנית את לוח הזמנים :name',
            'delete' => 'מחק את לוח הזמנים :name',
        ],
        'task' => [
            'create' => 'יצר משימה חדשה ":action" עבור לוח הזמנים :name',
            'update' => 'עדכן את המשימה ":action" עבור לוח הזמנים :name',
            'delete' => 'מחק משימה מלוח הזמנים :name',
        ],
        'settings' => [
            'rename' => 'שינה את שם השרת מ-:old ל-:new',
            'description' => 'שינה את תיאור השרת מ-:old ל-:new',
        ],
        'startup' => [
            'edit' => 'שינה את המשתנה :variable מ-":old" ל-":new"',
            'image' => 'עדכן את תמונת ה-Docker של השרת מ-:old ל-:new',
        ],
        'subuser' => [
            'create' => 'הוסיף את :email כמשתמש משנה',
            'update' => 'עדכן את הרשאות משתמש המשנה עבור :email',
            'delete' => 'הסיר את :email ממשתמשי המשנה',
        ],
    ],
];
