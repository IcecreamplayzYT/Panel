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

    'accepted' => ':attribute को स्वीकार किया जाना आवश्यक है।',
    'active_url' => ':attribute एक मान्य URL नहीं है।',
    'after' => ':attribute, :date के बाद की तिथि होनी चाहिए।',
    'after_or_equal' => ':attribute, :date के बाद या उसके बराबर की तिथि होनी चाहिए।',
    'alpha' => ':attribute में केवल अक्षर हो सकते हैं।',
    'alpha_dash' => ':attribute में केवल अक्षर, संख्याएँ और डैश हो सकते हैं।',
    'alpha_num' => ':attribute में केवल अक्षर और संख्याएँ हो सकती हैं।',
    'array' => ':attribute एक ऐरे (array) होना चाहिए।',
    'before' => ':attribute, :date से पहले की तिथि होनी चाहिए।',
    'before_or_equal' => ':attribute, :date से पहले या उसके बराबर की तिथि होनी चाहिए।',
    'between' => [
        'numeric' => ':attribute, :min और :max के बीच होना चाहिए।',
        'file' => ':attribute, :min और :max किलोबाइट के बीच होना चाहिए।',
        'string' => ':attribute, :min और :max अक्षरों के बीच होना चाहिए।',
        'array' => ':attribute में :min और :max के बीच आइटम होने चाहिए।',
    ],
    'boolean' => ':attribute फ़ील्ड true या false होना चाहिए।',
    'confirmed' => ':attribute की पुष्टि मेल नहीं खाती।',
    'date' => ':attribute एक मान्य तिथि नहीं है।',
    'date_format' => ':attribute प्रारूप :format से मेल नहीं खाता।',
    'different' => ':attribute और :other अलग-अलग होने चाहिए।',
    'digits' => ':attribute, :digits अंकों का होना चाहिए।',
    'digits_between' => ':attribute, :min और :max अंकों के बीच होना चाहिए।',
    'dimensions' => ':attribute के छवि आयाम अमान्य हैं।',
    'distinct' => ':attribute फ़ील्ड में डुप्लिकेट मान है।',
    'email' => ':attribute एक मान्य ईमेल पता होना चाहिए।',
    'exists' => 'चयनित :attribute अमान्य है।',
    'file' => ':attribute एक फ़ाइल होनी चाहिए।',
    'filled' => ':attribute फ़ील्ड आवश्यक है।',
    'image' => ':attribute एक छवि होनी चाहिए।',
    'in' => 'चयनित :attribute अमान्य है।',
    'in_array' => ':attribute फ़ील्ड :other में मौजूद नहीं है।',
    'integer' => ':attribute एक पूर्णांक होना चाहिए।',
    'ip' => ':attribute एक मान्य IP पता होना चाहिए।',
    'json' => ':attribute एक मान्य JSON स्ट्रिंग होनी चाहिए।',
    'max' => [
        'numeric' => ':attribute, :max से अधिक नहीं हो सकता।',
        'file' => ':attribute, :max किलोबाइट से अधिक नहीं हो सकता।',
        'string' => ':attribute, :max अक्षरों से अधिक नहीं हो सकता।',
        'array' => ':attribute में :max से अधिक आइटम नहीं हो सकते।',
    ],
    'mimes' => ':attribute इस प्रकार की फ़ाइल होनी चाहिए: :values।',
    'mimetypes' => ':attribute इस प्रकार की फ़ाइल होनी चाहिए: :values।',
    'min' => [
        'numeric' => ':attribute कम से कम :min होना चाहिए।',
        'file' => ':attribute कम से कम :min किलोबाइट होना चाहिए।',
        'string' => ':attribute कम से कम :min अक्षरों का होना चाहिए।',
        'array' => ':attribute में कम से कम :min आइटम होने चाहिए।',
    ],
    'not_in' => 'चयनित :attribute अमान्य है।',
    'numeric' => ':attribute एक संख्या होनी चाहिए।',
    'present' => ':attribute फ़ील्ड मौजूद होना चाहिए।',
    'regex' => ':attribute का प्रारूप अमान्य है।',
    'required' => ':attribute फ़ील्ड आवश्यक है।',
    'required_if' => 'जब :other का मान :value हो, तो :attribute फ़ील्ड आवश्यक है।',
    'required_unless' => ':attribute फ़ील्ड आवश्यक है जब तक कि :other, :values में न हो।',
    'required_with' => 'जब :values मौजूद हो, तो :attribute फ़ील्ड आवश्यक है।',
    'required_with_all' => 'जब :values मौजूद हों, तो :attribute फ़ील्ड आवश्यक है।',
    'required_without' => 'जब :values मौजूद न हो, तो :attribute फ़ील्ड आवश्यक है।',
    'required_without_all' => 'जब :values में से कोई भी मौजूद न हो, तो :attribute फ़ील्ड आवश्यक है।',
    'same' => ':attribute और :other मेल खाने चाहिए।',
    'size' => [
        'numeric' => ':attribute, :size होना चाहिए।',
        'file' => ':attribute, :size किलोबाइट होना चाहिए।',
        'string' => ':attribute, :size अक्षरों का होना चाहिए।',
        'array' => ':attribute में :size आइटम होने चाहिए।',
    ],
    'string' => ':attribute एक स्ट्रिंग होनी चाहिए।',
    'timezone' => ':attribute एक मान्य समय क्षेत्र होना चाहिए।',
    'unique' => ':attribute पहले ही लिया जा चुका है।',
    'uploaded' => ':attribute अपलोड करने में विफल रहा।',
    'url' => ':attribute का प्रारूप अमान्य है।',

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
        'variable_value' => ':env चर',
        'invalid_password' => 'इस खाते के लिए प्रदान किया गया पासवर्ड अमान्य था।',
    ],
];
