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

    'accepted' => ':attribute অবশ্যই গ্রহণ করতে হবে।',
    'active_url' => ':attribute একটি বৈধ URL নয়।',
    'after' => ':attribute অবশ্যই :date-এর পরের তারিখ হতে হবে।',
    'after_or_equal' => ':attribute অবশ্যই :date-এর পরের বা সমান তারিখ হতে হবে।',
    'alpha' => ':attribute-এ শুধুমাত্র অক্ষর থাকতে পারে।',
    'alpha_dash' => ':attribute-এ শুধুমাত্র অক্ষর, সংখ্যা এবং ড্যাশ থাকতে পারে।',
    'alpha_num' => ':attribute-এ শুধুমাত্র অক্ষর এবং সংখ্যা থাকতে পারে।',
    'array' => ':attribute অবশ্যই একটি অ্যারে হতে হবে।',
    'before' => ':attribute অবশ্যই :date-এর আগের তারিখ হতে হবে।',
    'before_or_equal' => ':attribute অবশ্যই :date-এর আগের বা সমান তারিখ হতে হবে।',
    'between' => [
        'numeric' => ':attribute অবশ্যই :min এবং :max-এর মধ্যে হতে হবে।',
        'file' => ':attribute অবশ্যই :min এবং :max কিলোবাইটের মধ্যে হতে হবে।',
        'string' => ':attribute অবশ্যই :min এবং :max অক্ষরের মধ্যে হতে হবে।',
        'array' => ':attribute-এ অবশ্যই :min থেকে :max-টি আইটেম থাকতে হবে।',
    ],
    'boolean' => ':attribute ক্ষেত্রটি অবশ্যই true বা false হতে হবে।',
    'confirmed' => ':attribute নিশ্চিতকরণটি মিলছে না।',
    'date' => ':attribute একটি বৈধ তারিখ নয়।',
    'date_format' => ':attribute ফরম্যাট :format-এর সাথে মেলে না।',
    'different' => ':attribute এবং :other অবশ্যই আলাদা হতে হবে।',
    'digits' => ':attribute অবশ্যই :digits সংখ্যার হতে হবে।',
    'digits_between' => ':attribute অবশ্যই :min থেকে :max সংখ্যার মধ্যে হতে হবে।',
    'dimensions' => ':attribute-এর ছবির মাত্রা অবৈধ।',
    'distinct' => ':attribute ক্ষেত্রটিতে একটি অনুলিপি মান রয়েছে।',
    'email' => ':attribute অবশ্যই একটি বৈধ ইমেইল ঠিকানা হতে হবে।',
    'exists' => 'নির্বাচিত :attribute অবৈধ।',
    'file' => ':attribute অবশ্যই একটি ফাইল হতে হবে।',
    'filled' => ':attribute ক্ষেত্রটি প্রয়োজনীয়।',
    'image' => ':attribute অবশ্যই একটি ছবি হতে হবে।',
    'in' => 'নির্বাচিত :attribute অবৈধ।',
    'in_array' => ':attribute ক্ষেত্রটি :other-এ বিদ্যমান নেই।',
    'integer' => ':attribute অবশ্যই একটি পূর্ণসংখ্যা হতে হবে।',
    'ip' => ':attribute অবশ্যই একটি বৈধ IP ঠিকানা হতে হবে।',
    'json' => ':attribute অবশ্যই একটি বৈধ JSON স্ট্রিং হতে হবে।',
    'max' => [
        'numeric' => ':attribute :max-এর বেশি হতে পারবে না।',
        'file' => ':attribute :max কিলোবাইটের বেশি হতে পারবে না।',
        'string' => ':attribute :max অক্ষরের বেশি হতে পারবে না।',
        'array' => ':attribute-এ :max-টির বেশি আইটেম থাকতে পারবে না।',
    ],
    'mimes' => ':attribute অবশ্যই এই ধরনের ফাইল হতে হবে: :values।',
    'mimetypes' => ':attribute অবশ্যই এই ধরনের ফাইল হতে হবে: :values।',
    'min' => [
        'numeric' => ':attribute কমপক্ষে :min হতে হবে।',
        'file' => ':attribute কমপক্ষে :min কিলোবাইট হতে হবে।',
        'string' => ':attribute কমপক্ষে :min অক্ষরের হতে হবে।',
        'array' => ':attribute-এ কমপক্ষে :min-টি আইটেম থাকতে হবে।',
    ],
    'not_in' => 'নির্বাচিত :attribute অবৈধ।',
    'numeric' => ':attribute অবশ্যই একটি সংখ্যা হতে হবে।',
    'present' => ':attribute ক্ষেত্রটি অবশ্যই উপস্থিত থাকতে হবে।',
    'regex' => ':attribute ফরম্যাটটি অবৈধ।',
    'required' => ':attribute ক্ষেত্রটি প্রয়োজনীয়।',
    'required_if' => 'যখন :other হলো :value, তখন :attribute ক্ষেত্রটি প্রয়োজনীয়।',
    'required_unless' => ':attribute ক্ষেত্রটি প্রয়োজনীয় যদি না :other, :values-এর মধ্যে থাকে।',
    'required_with' => 'যখন :values উপস্থিত থাকে, তখন :attribute ক্ষেত্রটি প্রয়োজনীয়।',
    'required_with_all' => 'যখন :values উপস্থিত থাকে, তখন :attribute ক্ষেত্রটি প্রয়োজনীয়।',
    'required_without' => 'যখন :values উপস্থিত না থাকে, তখন :attribute ক্ষেত্রটি প্রয়োজনীয়।',
    'required_without_all' => 'যখন :values-এর কোনোটিই উপস্থিত না থাকে, তখন :attribute ক্ষেত্রটি প্রয়োজনীয়।',
    'same' => ':attribute এবং :other অবশ্যই মিলতে হবে।',
    'size' => [
        'numeric' => ':attribute অবশ্যই :size হতে হবে।',
        'file' => ':attribute অবশ্যই :size কিলোবাইট হতে হবে।',
        'string' => ':attribute অবশ্যই :size অক্ষরের হতে হবে।',
        'array' => ':attribute-এ অবশ্যই :size-টি আইটেম থাকতে হবে।',
    ],
    'string' => ':attribute অবশ্যই একটি স্ট্রিং হতে হবে।',
    'timezone' => ':attribute অবশ্যই একটি বৈধ সময় অঞ্চল হতে হবে।',
    'unique' => ':attribute ইতিমধ্যেই নেওয়া হয়েছে।',
    'uploaded' => ':attribute আপলোড করতে ব্যর্থ হয়েছে।',
    'url' => ':attribute ফরম্যাটটি অবৈধ।',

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
        'variable_value' => ':env ভেরিয়েবল',
        'invalid_password' => 'এই অ্যাকাউন্টের জন্য প্রদত্ত পাসওয়ার্ডটি অবৈধ ছিল।',
    ],
];
