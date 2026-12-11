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

    'accepted' => ':attribute کو قبول کرنا ضروری ہے۔',
    'active_url' => ':attribute ایک درست URL نہیں ہے۔',
    'after' => ':attribute کو :date کے بعد کی تاریخ ہونا چاہیے۔',
    'after_or_equal' => ':attribute کو :date کے بعد یا اس کے برابر کی تاریخ ہونا چاہیے۔',
    'alpha' => ':attribute میں صرف حروف شامل ہو سکتے ہیں۔',
    'alpha_dash' => ':attribute میں صرف حروف، اعداد اور ڈیش شامل ہو سکتے ہیں۔',
    'alpha_num' => ':attribute میں صرف حروف اور اعداد شامل ہو سکتے ہیں۔',
    'array' => ':attribute کو ایک ایرے (array) ہونا چاہیے۔',
    'before' => ':attribute کو :date سے پہلے کی تاریخ ہونا چاہیے۔',
    'before_or_equal' => ':attribute کو :date سے پہلے یا اس کے برابر کی تاریخ ہونا چاہیے۔',
    'between' => [
        'numeric' => ':attribute کو :min اور :max کے درمیان ہونا چاہیے۔',
        'file' => ':attribute کو :min اور :max کلو بائٹس کے درمیان ہونا چاہیے۔',
        'string' => ':attribute کو :min اور :max حروف کے درمیان ہونا چاہیے۔',
        'array' => ':attribute میں :min اور :max کے درمیان آئٹمز ہونے چاہئیں۔',
    ],
    'boolean' => ':attribute فیلڈ کو true یا false ہونا چاہیے۔',
    'confirmed' => ':attribute کی تصدیق مماثل نہیں ہے۔',
    'date' => ':attribute ایک درست تاریخ نہیں ہے۔',
    'date_format' => ':attribute فارمیٹ :format سے مماثل نہیں ہے۔',
    'different' => ':attribute اور :other مختلف ہونے چاہئیں۔',
    'digits' => ':attribute کو :digits ہندسوں کا ہونا چاہیے۔',
    'digits_between' => ':attribute کو :min اور :max ہندسوں کے درمیان ہونا چاہیے۔',
    'dimensions' => ':attribute میں تصویر کے غلط ابعاد ہیں۔',
    'distinct' => ':attribute فیلڈ میں ڈپلیکیٹ قدر ہے۔',
    'email' => ':attribute کو ایک درست ای میل پتہ ہونا چاہیے۔',
    'exists' => 'منتخب کردہ :attribute غلط ہے۔',
    'file' => ':attribute کو ایک فائل ہونا چاہیے۔',
    'filled' => ':attribute فیلڈ لازمی ہے۔',
    'image' => ':attribute کو ایک تصویر ہونا چاہیے۔',
    'in' => 'منتخب کردہ :attribute غلط ہے۔',
    'in_array' => ':attribute فیلڈ :other میں موجود نہیں ہے۔',
    'integer' => ':attribute کو ایک مکمل عدد ہونا چاہیے۔',
    'ip' => ':attribute کو ایک درست IP پتہ ہونا چاہیے۔',
    'json' => ':attribute کو ایک درست JSON سٹرنگ ہونا چاہیے۔',
    'max' => [
        'numeric' => ':attribute :max سے بڑا نہیں ہو سکتا۔',
        'file' => ':attribute :max کلو بائٹس سے بڑا نہیں ہو سکتا۔',
        'string' => ':attribute :max حروف سے زیادہ نہیں ہو سکتا۔',
        'array' => ':attribute میں :max سے زیادہ آئٹمز نہیں ہو سکتے۔',
    ],
    'mimes' => ':attribute کو :values قسم کی فائل ہونا چاہیے۔',
    'mimetypes' => ':attribute کو :values قسم کی فائل ہونا چاہیے۔',
    'min' => [
        'numeric' => ':attribute کو کم از کم :min ہونا چاہیے۔',
        'file' => ':attribute کو کم از کم :min کلو بائٹس ہونا چاہیے۔',
        'string' => ':attribute کو کم از کم :min حروف کا ہونا چاہیے۔',
        'array' => ':attribute میں کم از کم :min آئٹمز ہونے چاہئیں۔',
    ],
    'not_in' => 'منتخب کردہ :attribute غلط ہے۔',
    'numeric' => ':attribute کو ایک عدد ہونا چاہیے۔',
    'present' => ':attribute فیلڈ موجود ہونی چاہیے۔',
    'regex' => ':attribute فارمیٹ غلط ہے۔',
    'required' => ':attribute فیلڈ لازمی ہے۔',
    'required_if' => ':attribute فیلڈ لازمی ہے جب :other :value ہو۔',
    'required_unless' => ':attribute فیلڈ لازمی ہے جب تک :other :values میں نہ ہو۔',
    'required_with' => ':attribute فیلڈ لازمی ہے جب :values موجود ہو۔',
    'required_with_all' => ':attribute فیلڈ لازمی ہے جب :values موجود ہو۔',
    'required_without' => ':attribute فیلڈ لازمی ہے جب :values موجود نہ ہو۔',
    'required_without_all' => ':attribute فیلڈ لازمی ہے جب :values میں سے کوئی بھی موجود نہ ہو۔',
    'same' => ':attribute اور :other کو مماثل ہونا چاہیے۔',
    'size' => [
        'numeric' => ':attribute کو :size ہونا چاہیے۔',
        'file' => ':attribute کو :size کلو بائٹس ہونا چاہیے۔',
        'string' => ':attribute کو :size حروف کا ہونا چاہیے۔',
        'array' => ':attribute میں :size آئٹمز شامل ہونے چاہئیں۔',
    ],
    'string' => ':attribute کو ایک سٹرنگ ہونا چاہیے۔',
    'timezone' => ':attribute کو ایک درست زون ہونا چاہیے۔',
    'unique' => ':attribute پہلے ہی لیا جا چکا ہے۔',
    'uploaded' => ':attribute اپ لوڈ کرنے میں ناکام رہا۔',
    'url' => ':attribute فارمیٹ غلط ہے۔',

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
        'variable_value' => ':env متغیر',
        'invalid_password' => 'اس اکاؤنٹ کے لیے فراہم کردہ پاس ورڈ غلط تھا۔',
    ],
];
