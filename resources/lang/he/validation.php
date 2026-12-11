<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Validation Language Lines
    |--------------------------------------------------------------------------
    |
    | The following language lines contain the default error messages used by
    | the validator class. Some of these rules have multiple versions such
    | as the size rules. Feel free to tweak each of these messages here.
    |
    */

    'accepted' => 'יש לאשר את :attribute.',
    'active_url' => ':attribute אינו כתובת URL תקינה.',
    'after' => ':attribute חייב להיות תאריך לאחר :date.',
    'after_or_equal' => ':attribute חייב להיות תאריך זהה או מאוחר מ-:date.',
    'alpha' => ':attribute יכול להכיל אותיות בלבד.',
    'alpha_dash' => ':attribute יכול להכיל אותיות, ספרות ומקפים בלבד.',
    'alpha_num' => ':attribute יכול להכיל אותיות וספרות בלבד.',
    'array' => ':attribute חייב להיות מערך.',
    'before' => ':attribute חייב להיות תאריך לפני :date.',
    'before_or_equal' => ':attribute חייב להיות תאריך זהה או מוקדם מ-:date.',
    'between' => [
        'numeric' => ':attribute חייב להיות בין :min ל-:max.',
        'file' => ':attribute חייב להיות בין :min ל-:max קילובייט.',
        'string' => ':attribute חייב להיות בין :min ל-:max תווים.',
        'array' => ':attribute חייב להכיל בין :min ל-:max פריטים.',
    ],
    'boolean' => 'השדה :attribute חייב להיות אמת או שקר.',
    'confirmed' => 'אימות :attribute אינו תואם.',
    'date' => ':attribute אינו תאריך תקין.',
    'date_format' => ':attribute אינו תואם לפורמט :format.',
    'different' => ':attribute ו-:other חייבים להיות שונים.',
    'digits' => ':attribute חייב להיות באורך :digits ספרות.',
    'digits_between' => ':attribute חייב להיות בין :min ל-:max ספרות.',
    'dimensions' => 'ל-:attribute יש מידות תמונה לא תקינות.',
    'distinct' => 'לשדה :attribute יש ערך כפול.',
    'email' => ':attribute חייב להיות כתובת אימייל תקינה.',
    'exists' => ':attribute שנבחר אינו תקין.',
    'file' => ':attribute חייב להיות קובץ.',
    'filled' => 'השדה :attribute הוא שדה חובה.',
    'image' => ':attribute חייב להיות תמונה.',
    'in' => ':attribute שנבחר אינו תקין.',
    'in_array' => 'השדה :attribute אינו קיים ב-:other.',
    'integer' => ':attribute חייב להיות מספר שלם.',
    'ip' => ':attribute חייב להיות כתובת IP תקינה.',
    'json' => ':attribute חייב להיות מחרוזת JSON תקינה.',
    'max' => [
        'numeric' => ':attribute לא יכול להיות גדול מ-:max.',
        'file' => ':attribute לא יכול להיות גדול מ-:max קילובייט.',
        'string' => ':attribute לא יכול להכיל יותר מ-:max תווים.',
        'array' => ':attribute לא יכול להכיל יותר מ-:max פריטים.',
    ],
    'mimes' => ':attribute חייב להיות קובץ מסוג: :values.',
    'mimetypes' => ':attribute חייב להיות קובץ מסוג: :values.',
    'min' => [
        'numeric' => ':attribute חייב להיות לפחות :min.',
        'file' => ':attribute חייב להיות לפחות :min קילובייט.',
        'string' => ':attribute חייב להכיל לפחות :min תווים.',
        'array' => ':attribute חייב להכיל לפחות :min פריטים.',
    ],
    'not_in' => ':attribute שנבחר אינו תקין.',
    'numeric' => ':attribute חייב להיות מספר.',
    'present' => 'השדה :attribute חייב להיות נוכח.',
    'regex' => 'הפורמט של :attribute אינו תקין.',
    'required' => 'השדה :attribute הוא שדה חובה.',
    'required_if' => 'השדה :attribute הוא חובה כאשר :other הוא :value.',
    'required_unless' => 'השדה :attribute הוא חובה אלא אם :other נמצא ב-:values.',
    'required_with' => 'השדה :attribute הוא חובה כאשר :values קיים.',
    'required_with_all' => 'השדה :attribute הוא חובה כאשר :values קיים.',
    'required_without' => 'השדה :attribute הוא חובה כאשר :values אינו קיים.',
    'required_without_all' => 'השדה :attribute הוא חובה כאשר אף אחד מ-:values אינו קיים.',
    'same' => ':attribute ו-:other חייבים להתאים.',
    'size' => [
        'numeric' => ':attribute חייב להיות :size.',
        'file' => ':attribute חייב להיות :size קילובייט.',
        'string' => ':attribute חייב להיות באורך :size תווים.',
        'array' => ':attribute חייב להכיל :size פריטים.',
    ],
    'string' => ':attribute חייב להיות מחרוזת.',
    'timezone' => ':attribute חייב להיות אזור זמן תקין.',
    'unique' => ':attribute כבר תפוס.',
    'uploaded' => 'העלאת :attribute נכשלה.',
    'url' => 'הפורמט של :attribute אינו תקין.',

    /*
    |--------------------------------------------------------------------------
    | Custom Validation Attributes
    |--------------------------------------------------------------------------
    |
    | The following language lines are used to swap attribute place-holders
    | with something more reader friendly such as E-Mail Address instead
    | of "email". This simply helps us make messages a little cleaner.
    |
    */

    'attributes' => [],

    // Internal validation logic for Pterodactyl
    'internal' => [
        'variable_value' => 'משתנה :env',
        'invalid_password' => 'הסיסמה שסופקה אינה תקינה עבור חשבון זה.',
    ],
];
