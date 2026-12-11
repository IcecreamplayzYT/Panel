<?php

return [
    'validation' => [
        'fqdn_not_resolvable' => 'FQDN hoặc địa chỉ IP được cung cấp không phân giải được thành địa chỉ IP hợp lệ.',
        'fqdn_required_for_ssl' => 'Cần có tên miền đầy đủ (FQDN) phân giải thành địa chỉ IP công khai để sử dụng SSL cho node này.',
    ],
    'notices' => [
        'allocations_added' => 'Các phân bổ đã được thêm thành công vào node này.',
        'node_deleted' => 'Node đã được xóa thành công khỏi panel.',
        'location_required' => 'Bạn phải cấu hình ít nhất một vị trí trước khi có thể thêm node vào panel này.',
        'node_created' => 'Đã tạo thành công node mới. Bạn có thể tự động cấu hình daemon trên máy này bằng cách truy cập tab \'Cấu hình\'. Trước khi có thể thêm bất kỳ máy chủ nào, bạn phải phân bổ ít nhất một địa chỉ IP và cổng.',
        'node_updated' => 'Thông tin node đã được cập nhật. Nếu có bất kỳ cài đặt daemon nào bị thay đổi, bạn sẽ cần khởi động lại daemon để các thay đổi đó có hiệu lực.',
        'unallocated_deleted' => 'Đã xóa tất cả các cổng chưa phân bổ cho <code>:ip</code>.',
    ],
];
