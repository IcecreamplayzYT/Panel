<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => 'लॉगिन विफल रहा',
        'success' => 'लॉगिन किया गया',
        'password-reset' => 'पासवर्ड रीसेट किया गया',
        'reset-password' => 'पासवर्ड रीसेट का अनुरोध किया गया',
        'checkpoint' => 'दो-कारक प्रमाणीकरण का अनुरोध किया गया',
        'recovery-token' => 'दो-कारक रिकवरी टोकन का उपयोग किया गया',
        'token' => 'दो-कारक चुनौती हल की गई',
        'ip-blocked' => ':identifier के लिए असूचीबद्ध IP पते से अनुरोध अवरुद्ध किया गया',
        'sftp' => [
            'fail' => 'SFTP लॉगिन विफल रहा',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'नया उपयोगकर्ता :email बनाया गया',
        ],
        'account' => [
            'email-changed' => 'ईमेल :old से बदलकर :new किया गया',
            'password-changed' => 'पासवर्ड बदला गया',
        ],
        'api-key' => [
            'create' => 'नई API कुंजी :identifier बनाई गई',
            'delete' => 'API कुंजी :identifier हटाई गई',
        ],
        'ssh-key' => [
            'create' => 'खाते में SSH कुंजी :fingerprint जोड़ी गई',
            'delete' => 'खाते से SSH कुंजी :fingerprint हटाई गई',
        ],
        'two-factor' => [
            'create' => 'दो-कारक प्रमाणीकरण सक्षम किया गया',
            'delete' => 'दो-कारक प्रमाणीकरण अक्षम किया गया',
        ],
    ],
    'server' => [
        'reinstall' => 'सर्वर पुनः इंस्टॉल किया गया',
        'console' => [
            'command' => 'सर्वर पर ":command" निष्पादित किया गया',
        ],
        'power' => [
            'start' => 'सर्वर शुरू किया गया',
            'stop' => 'सर्वर बंद किया गया',
            'restart' => 'सर्वर पुनरारंभ किया गया',
            'kill' => 'सर्वर प्रक्रिया समाप्त (Kill) की गई',
        ],
        'backup' => [
            'download' => ':name बैकअप डाउनलोड किया गया',
            'delete' => ':name बैकअप हटाया गया',
            'restore' => ':name बैकअप पुनर्स्थापित किया गया (हटाई गई फ़ाइलें: :truncate)',
            'restore-complete' => ':name बैकअप की पुनर्स्थापना पूरी हुई',
            'restore-failed' => ':name बैकअप की पुनर्स्थापना पूरी करने में विफल',
            'start' => 'नया बैकअप :name शुरू किया गया',
            'complete' => ':name बैकअप को पूर्ण के रूप में चिह्नित किया गया',
            'fail' => ':name बैकअप को विफल के रूप में चिह्नित किया गया',
            'lock' => ':name बैकअप को लॉक किया गया',
            'unlock' => ':name बैकअप को अनलॉक किया गया',
        ],
        'database' => [
            'create' => 'नया डेटाबेस :name बनाया गया',
            'rotate-password' => 'डेटाबेस :name के लिए पासवर्ड बदला गया',
            'delete' => 'डेटाबेस :name हटाया गया',
        ],
        'file' => [
            'compress_one' => ':directory:files.0 को संपीड़ित किया गया',
            'compress_other' => ':directory में :count फ़ाइलों को संपीड़ित किया गया',
            'read' => ':file की सामग्री देखी गई',
            'copy' => ':file की एक प्रति बनाई गई',
            'create-directory' => 'निर्देशिका :directory:name बनाई गई',
            'decompress' => ':directory में :files को अनपैक किया गया',
            'delete_one' => ':directory:files.0 को हटाया गया',
            'delete_other' => ':directory में :count फ़ाइलों को हटाया गया',
            'download' => ':file डाउनलोड किया गया',
            'pull' => ':url से :directory में एक दूरस्थ फ़ाइल डाउनलोड की गई',
            'rename_one' => ':directory:files.0.from का नाम बदलकर :directory:files.0.to किया गया',
            'rename_other' => ':directory में :count फ़ाइलों का नाम बदला गया',
            'write' => ':file में नई सामग्री लिखी गई',
            'upload' => 'फ़ाइल अपलोड शुरू किया गया',
            'uploaded' => ':directory:file अपलोड किया गया',
        ],
        'sftp' => [
            'denied' => 'अनुमतियों के कारण SFTP एक्सेस अवरुद्ध किया गया',
            'create_one' => ':files.0 बनाया गया',
            'create_other' => ':count नई फ़ाइलें बनाई गईं',
            'write_one' => ':files.0 की सामग्री संशोधित की गई',
            'write_other' => ':count फ़ाइलों की सामग्री संशोधित की गई',
            'delete_one' => ':files.0 हटाया गया',
            'delete_other' => ':count फ़ाइलें हटाई गईं',
            'create-directory_one' => ':files.0 निर्देशिका बनाई गई',
            'create-directory_other' => ':count निर्देशिकाएँ बनाई गईं',
            'rename_one' => ':files.0.from का नाम बदलकर :files.0.to किया गया',
            'rename_other' => ':count फ़ाइलों का नाम बदला या स्थानांतरित किया गया',
        ],
        'allocation' => [
            'create' => 'सर्वर में :allocation जोड़ा गया',
            'notes' => ':allocation के लिए नोट्स ":old" से ":new" में अपडेट किए गए',
            'primary' => ':allocation को प्राथमिक सर्वर आवंटन के रूप में सेट किया गया',
            'delete' => ':allocation आवंटन हटाया गया',
        ],
        'schedule' => [
            'create' => ':name शेड्यूल बनाया गया',
            'update' => ':name शेड्यूल अपडेट किया गया',
            'execute' => ':name शेड्यूल को मैन्युअल रूप से निष्पादित किया गया',
            'delete' => ':name शेड्यूल हटाया गया',
        ],
        'task' => [
            'create' => ':name शेड्यूल के लिए एक नया ":action" कार्य बनाया गया',
            'update' => ':name शेड्यूल के लिए ":action" कार्य अपडेट किया गया',
            'delete' => ':name शेड्यूल के लिए एक कार्य हटाया गया',
        ],
        'settings' => [
            'rename' => 'सर्वर का नाम :old से बदलकर :new किया गया',
            'description' => 'सर्वर विवरण :old से बदलकर :new किया गया',
        ],
        'startup' => [
            'edit' => ':variable चर को ":old" से बदलकर ":new" किया गया',
            'image' => 'सर्वर के लिए Docker छवि :old से :new में अपडेट की गई',
        ],
        'subuser' => [
            'create' => ':email को सब-यूज़र के रूप में जोड़ा गया',
            'update' => ':email के लिए सब-यूज़र अनुमतियाँ अपडेट की गईं',
            'delete' => ':email को सब-यूज़र के रूप में हटाया गया',
        ],
    ],
];
