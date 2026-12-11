<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => 'লগইন ব্যর্থ হয়েছে',
        'success' => 'লগইন করা হয়েছে',
        'password-reset' => 'পাসওয়ার্ড রিসেট করা হয়েছে',
        'reset-password' => 'পাসওয়ার্ড রিসেটের অনুরোধ করা হয়েছে',
        'checkpoint' => 'দুই-ধাপের প্রমাণীকরণ অনুরোধ করা হয়েছে',
        'recovery-token' => 'দুই-ধাপের রিকভারি টোকেন ব্যবহার করা হয়েছে',
        'token' => 'দুই-ধাপের চ্যালেঞ্জ সমাধান করা হয়েছে',
        'ip-blocked' => ':identifier-এর জন্য তালিকাভুক্ত নয় এমন IP ঠিকানা থেকে অনুরোধ ব্লক করা হয়েছে',
        'sftp' => [
            'fail' => 'SFTP লগইন ব্যর্থ হয়েছে',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'নতুন ব্যবহারকারী :email তৈরি করা হয়েছে',
        ],
        'account' => [
            'email-changed' => 'ইমেইল :old থেকে :new-এ পরিবর্তন করা হয়েছে',
            'password-changed' => 'পাসওয়ার্ড পরিবর্তন করা হয়েছে',
        ],
        'api-key' => [
            'create' => 'নতুন API কী :identifier তৈরি করা হয়েছে',
            'delete' => 'API কী :identifier মুছে ফেলা হয়েছে',
        ],
        'ssh-key' => [
            'create' => 'অ্যাকাউন্টে SSH কী :fingerprint যোগ করা হয়েছে',
            'delete' => 'অ্যাকাউন্ট থেকে SSH কী :fingerprint সরানো হয়েছে',
        ],
        'two-factor' => [
            'create' => 'দুই-ধাপের প্রমাণীকরণ সক্রিয় করা হয়েছে',
            'delete' => 'দুই-ধাপের প্রমাণীকরণ নিষ্ক্রিয় করা হয়েছে',
        ],
    ],
    'server' => [
        'reinstall' => 'সার্ভার পুনরায় ইনস্টল করা হয়েছে',
        'console' => [
            'command' => 'সার্ভারে ":command" চালানো হয়েছে',
        ],
        'power' => [
            'start' => 'সার্ভার শুরু করা হয়েছে',
            'stop' => 'সার্ভার বন্ধ করা হয়েছে',
            'restart' => 'সার্ভার পুনরায় চালু করা হয়েছে',
            'kill' => 'সার্ভার প্রক্রিয়া জোরপূর্বক বন্ধ (Kill) করা হয়েছে',
        ],
        'backup' => [
            'download' => ':name ব্যাকআপ ডাউনলোড করা হয়েছে',
            'delete' => ':name ব্যাকআপ মুছে ফেলা হয়েছে',
            'restore' => ':name ব্যাকআপ পুনরুদ্ধার করা হয়েছে (মুছে ফেলা ফাইল: :truncate)',
            'restore-complete' => ':name ব্যাকআপ পুনরুদ্ধার সম্পন্ন হয়েছে',
            'restore-failed' => ':name ব্যাকআপ পুনরুদ্ধার সম্পন্ন করতে ব্যর্থ হয়েছে',
            'start' => 'নতুন ব্যাকআপ :name শুরু করা হয়েছে',
            'complete' => ':name ব্যাকআপ সম্পূর্ণ হিসেবে চিহ্নিত করা হয়েছে',
            'fail' => ':name ব্যাকআপ ব্যর্থ হিসেবে চিহ্নিত করা হয়েছে',
            'lock' => ':name ব্যাকআপ লক করা হয়েছে',
            'unlock' => ':name ব্যাকআপ আনলক করা হয়েছে',
        ],
        'database' => [
            'create' => 'নতুন ডাটাবেস :name তৈরি করা হয়েছে',
            'rotate-password' => 'ডাটাবেস :name-এর জন্য পাসওয়ার্ড পরিবর্তন করা হয়েছে',
            'delete' => 'ডাটাবেস :name মুছে ফেলা হয়েছে',
        ],
        'file' => [
            'compress_one' => ':directory:files.0 সংকুচিত করা হয়েছে',
            'compress_other' => ':directory-তে :count-টি ফাইল সংকুচিত করা হয়েছে',
            'read' => ':file-এর বিষয়বস্তু দেখা হয়েছে',
            'copy' => ':file-এর একটি অনুলিপি তৈরি করা হয়েছে',
            'create-directory' => 'ডিরেক্টরি :directory:name তৈরি করা হয়েছে',
            'decompress' => ':directory-তে :files আনপ্যাক করা হয়েছে',
            'delete_one' => ':directory:files.0 মুছে ফেলা হয়েছে',
            'delete_other' => ':directory-তে :count-টি ফাইল মুছে ফেলা হয়েছে',
            'download' => ':file ডাউনলোড করা হয়েছে',
            'pull' => ':url থেকে :directory-তে একটি দূরবর্তী ফাইল ডাউনলোড করা হয়েছে',
            'rename_one' => ':directory:files.0.from-এর নাম পরিবর্তন করে :directory:files.0.to রাখা হয়েছে',
            'rename_other' => ':directory-তে :count-টি ফাইলের নাম পরিবর্তন করা হয়েছে',
            'write' => ':file-এ নতুন বিষয়বস্তু লেখা হয়েছে',
            'upload' => 'ফাইল আপলোড শুরু হয়েছে',
            'uploaded' => ':directory:file আপলোড করা হয়েছে',
        ],
        'sftp' => [
            'denied' => 'অনুমতির কারণে SFTP অ্যাক্সেস ব্লক করা হয়েছে',
            'create_one' => ':files.0 তৈরি করা হয়েছে',
            'create_other' => ':count-টি নতুন ফাইল তৈরি করা হয়েছে',
            'write_one' => ':files.0-এর বিষয়বস্তু সংশোধন করা হয়েছে',
            'write_other' => ':count-টি ফাইলের বিষয়বস্তু সংশোধন করা হয়েছে',
            'delete_one' => ':files.0 মুছে ফেলা হয়েছে',
            'delete_other' => ':count-টি ফাইল মুছে ফেলা হয়েছে',
            'create-directory_one' => ':files.0 ডিরেক্টরি তৈরি করা হয়েছে',
            'create-directory_other' => ':count-টি ডিরেক্টরি তৈরি করা হয়েছে',
            'rename_one' => ':files.0.from-এর নাম পরিবর্তন করে :files.0.to রাখা হয়েছে',
            'rename_other' => ':count-টি ফাইলের নাম পরিবর্তন বা সরানো হয়েছে',
        ],
        'allocation' => [
            'create' => 'সার্ভারে :allocation যোগ করা হয়েছে',
            'notes' => ':allocation-এর জন্য নোট ":old" থেকে ":new"-তে আপডেট করা হয়েছে',
            'primary' => ':allocation-কে প্রাথমিক সার্ভার বরাদ্দ হিসেবে সেট করা হয়েছে',
            'delete' => ':allocation বরাদ্দ মুছে ফেলা হয়েছে',
        ],
        'schedule' => [
            'create' => ':name সময়সূচী তৈরি করা হয়েছে',
            'update' => ':name সময়সূচী আপডেট করা হয়েছে',
            'execute' => ':name সময়সূচী ম্যানুয়ালি চালানো হয়েছে',
            'delete' => ':name সময়সূচী মুছে ফেলা হয়েছে',
        ],
        'task' => [
            'create' => ':name সময়সূচীর জন্য একটি নতুন ":action" কাজ তৈরি করা হয়েছে',
            'update' => ':name সময়সূচীর জন্য ":action" কাজটি আপডেট করা হয়েছে',
            'delete' => ':name সময়সূচীর জন্য একটি কাজ মুছে ফেলা হয়েছে',
        ],
        'settings' => [
            'rename' => 'সার্ভারের নাম :old থেকে :new-এ পরিবর্তন করা হয়েছে',
            'description' => 'সার্ভারের বিবরণ :old থেকে :new-এ পরিবর্তন করা হয়েছে',
        ],
        'startup' => [
            'edit' => ':variable ভেরিয়েবলটি ":old" থেকে ":new"-তে পরিবর্তন করা হয়েছে',
            'image' => 'সার্ভারের জন্য Docker ইমেজ :old থেকে :new-এ আপডেট করা হয়েছে',
        ],
        'subuser' => [
            'create' => ':email-কে সাব-ইউজার হিসেবে যোগ করা হয়েছে',
            'update' => ':email-এর জন্য সাব-ইউজার অনুমতি আপডেট করা হয়েছে',
            'delete' => ':email-কে সাব-ইউজার থেকে সরানো হয়েছে',
        ],
    ],
];
