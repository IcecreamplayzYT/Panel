<?php

return [
    'daemon_connection_failed' => 'Đã xảy ra ngoại lệ khi cố gắng giao tiếp với daemon dẫn đến mã phản hồi HTTP/:code. Ngoại lệ này đã được ghi nhật ký.',
    'node' => [
        'servers_attached' => 'Node phải không có máy chủ nào được liên kết để có thể xóa.',
        'daemon_off_config_updated' => 'Cấu hình daemon đã được cập nhật, tuy nhiên đã xảy ra lỗi khi cố gắng tự động cập nhật tệp cấu hình trên Daemon. Bạn sẽ cần cập nhật thủ công tệp cấu hình (config.yml) để daemon áp dụng các thay đổi này.',
    ],
    'allocations' => [
        'server_using' => 'Hiện có một máy chủ được gán cho phân bổ này. Chỉ có thể xóa phân bổ khi không có máy chủ nào được gán.',
        'too_many_ports' => 'Không hỗ trợ thêm hơn 1000 cổng trong một dải cùng lúc.',
        'invalid_mapping' => 'Ánh xạ được cung cấp cho :port không hợp lệ và không thể xử lý.',
        'cidr_out_of_range' => 'Ký pháp CIDR chỉ cho phép mặt nạ từ /25 đến /32.',
        'port_out_of_range' => 'Các cổng trong phân bổ phải lớn hơn 1024 và nhỏ hơn hoặc bằng 65535.',
    ],
    'nest' => [
        'delete_has_servers' => 'Không thể xóa Nest đang có máy chủ hoạt động gắn kèm khỏi Panel.',
        'egg' => [
            'delete_has_servers' => 'Không thể xóa Egg đang có máy chủ hoạt động gắn kèm khỏi Panel.',
            'invalid_copy_id' => 'Egg được chọn để sao chép tập lệnh không tồn tại hoặc chính nó đang sao chép một tập lệnh khác.',
            'must_be_child' => 'Chỉ thị "Sao chép cài đặt từ" cho Egg này phải là một tùy chọn con của Nest đã chọn.',
            'has_children' => 'Egg này là cha của một hoặc nhiều Egg khác. Vui lòng xóa các Egg đó trước khi xóa Egg này.',
        ],
        'variables' => [
            'env_not_unique' => 'Biến môi trường :name phải là duy nhất đối với Egg này.',
            'reserved_name' => 'Biến môi trường :name được bảo vệ và không thể gán cho một biến.',
            'bad_validation_rule' => 'Quy tắc xác thực ":rule" không phải là quy tắc hợp lệ cho ứng dụng này.',
        ],
        'importer' => [
            'json_error' => 'Đã xảy ra lỗi khi cố gắng phân tích cú pháp tệp JSON: :error.',
            'file_error' => 'Tệp JSON được cung cấp không hợp lệ.',
            'invalid_json_provided' => 'Tệp JSON được cung cấp không ở định dạng có thể nhận diện.',
        ],
    ],
    'subusers' => [
        'editing_self' => 'Không được phép chỉnh sửa tài khoản người dùng phụ của chính bạn.',
        'user_is_owner' => 'Bạn không thể thêm chủ sở hữu máy chủ làm người dùng phụ cho máy chủ này.',
        'subuser_exists' => 'Một người dùng với địa chỉ email đó đã được gán làm người dùng phụ cho máy chủ này.',
    ],
    'databases' => [
        'delete_has_databases' => 'Không thể xóa máy chủ cơ sở dữ liệu đang có các cơ sở dữ liệu hoạt động liên kết tới nó.',
    ],
    'tasks' => [
        'chain_interval_too_long' => 'Thời gian giãn cách tối đa cho một tác vụ nối tiếp là 15 phút.',
    ],
    'locations' => [
        'has_nodes' => 'Không thể xóa vị trí đang có node hoạt động gắn kèm.',
    ],
    'users' => [
        'node_revocation_failed' => 'Không thể thu hồi khóa trên <a href=":link">Node #:node</a>. :error',
    ],
    'deployment' => [
        'no_viable_nodes' => 'Không tìm thấy node nào đáp ứng các yêu cầu được chỉ định cho việc triển khai tự động.',
        'no_viable_allocations' => 'Không tìm thấy phân bổ nào đáp ứng các yêu cầu để triển khai tự động.',
    ],
    'api' => [
        'resource_not_found' => 'Tài nguyên được yêu cầu không tồn tại trên máy chủ này.',
    ],
];
