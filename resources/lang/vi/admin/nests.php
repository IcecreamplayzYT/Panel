<?php

return [
    'notices' => [
        'created' => 'Đã tạo thành công nest mới: :name.',
        'deleted' => 'Đã xóa thành công nest được yêu cầu khỏi Panel.',
        'updated' => 'Đã cập nhật thành công các tùy chọn cấu hình nest.',
    ],
    'eggs' => [
        'notices' => [
            'imported' => 'Đã nhập thành công Egg này và các biến liên quan của nó.',
            'updated_via_import' => 'Egg này đã được cập nhật bằng tệp được cung cấp.',
            'deleted' => 'Đã xóa thành công egg được yêu cầu khỏi Panel.',
            'updated' => 'Cấu hình Egg đã được cập nhật thành công.',
            'script_updated' => 'Tập lệnh cài đặt Egg đã được cập nhật và sẽ chạy bất cứ khi nào máy chủ được cài đặt.',
            'egg_created' => 'Một egg mới đã được tạo thành công. Bạn sẽ cần khởi động lại bất kỳ daemon nào đang chạy để áp dụng egg mới này.',
        ],
    ],
    'variables' => [
        'notices' => [
            'variable_deleted' => 'Biến ":variable" đã bị xóa và sẽ không còn khả dụng cho máy chủ sau khi xây dựng lại.',
            'variable_updated' => 'Biến ":variable" đã được cập nhật. Bạn sẽ cần xây dựng lại bất kỳ máy chủ nào đang sử dụng biến này để áp dụng các thay đổi.',
            'variable_created' => 'Biến mới đã được tạo thành công và gán cho egg này.',
        ],
    ],
];
