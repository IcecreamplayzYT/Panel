<?php

return [
    'location' => [
        'no_location_found' => 'Không thể tìm thấy bản ghi nào khớp với mã ngắn được cung cấp.',
        'ask_short' => 'Mã ngắn vị trí',
        'ask_long' => 'Mô tả vị trí',
        'created' => 'Đã tạo thành công vị trí mới (:name) với ID là :id.',
        'deleted' => 'Đã xóa thành công vị trí được yêu cầu.',
    ],
    'user' => [
        'search_users' => 'Nhập Tên đăng nhập, ID người dùng hoặc Địa chỉ Email',
        'select_search_user' => 'ID của người dùng cần xóa (Nhập \'0\' để tìm kiếm lại)',
        'deleted' => 'Đã xóa người dùng thành công khỏi Panel.',
        'confirm_delete' => 'Bạn có chắc chắn muốn xóa người dùng này khỏi Panel không?',
        'no_users_found' => 'Không tìm thấy người dùng nào cho từ khóa tìm kiếm được cung cấp.',
        'multiple_found' => 'Đã tìm thấy nhiều tài khoản cho người dùng được cung cấp, không thể xóa người dùng do cờ --no-interaction.',
        'ask_admin' => 'Người dùng này có phải là quản trị viên không?',
        'ask_email' => 'Địa chỉ Email',
        'ask_username' => 'Tên đăng nhập',
        'ask_name_first' => 'Tên',
        'ask_name_last' => 'Họ',
        'ask_password' => 'Mật khẩu',
        'ask_password_tip' => 'Nếu bạn muốn tạo tài khoản với mật khẩu ngẫu nhiên được gửi qua email cho người dùng, hãy chạy lại lệnh này (CTRL+C) và truyền cờ `--no-password`.',
        'ask_password_help' => 'Mật khẩu phải dài ít nhất 8 ký tự và chứa ít nhất một chữ cái viết hoa và một chữ số.',
        '2fa_help_text' => [
            'Lệnh này sẽ tắt xác thực 2 yếu tố cho tài khoản của người dùng nếu nó đang được bật. Chỉ nên sử dụng lệnh này để khôi phục tài khoản nếu người dùng bị khóa khỏi tài khoản của họ.',
            'Nếu đây không phải là điều bạn muốn làm, hãy nhấn CTRL+C để thoát khỏi tiến trình này.',
        ],
        '2fa_disabled' => 'Xác thực 2 yếu tố đã bị tắt cho :email.',
    ],
    'schedule' => [
        'output_line' => 'Đang điều phối tác vụ cho công việc đầu tiên trong `:schedule` (:hash).',
    ],
    'maintenance' => [
        'deleting_service_backup' => 'Đang xóa tệp sao lưu dịch vụ :file.',
    ],
    'server' => [
        'rebuild_failed' => 'Yêu cầu xây dựng lại cho ":name" (#:id) trên node ":node" đã thất bại với lỗi: :message',
        'reinstall' => [
            'failed' => 'Yêu cầu cài đặt lại cho ":name" (#:id) trên node ":node" đã thất bại với lỗi: :message',
            'confirm' => 'Bạn sắp cài đặt lại một nhóm máy chủ. Bạn có muốn tiếp tục không?',
        ],
        'power' => [
            'confirm' => 'Bạn sắp thực hiện thao tác :action đối với :count máy chủ. Bạn có muốn tiếp tục không?',
            'action_failed' => 'Yêu cầu thao tác nguồn cho ":name" (#:id) trên node ":node" đã thất bại với lỗi: :message',
        ],
    ],
    'environment' => [
        'mail' => [
            'ask_smtp_host' => 'Máy chủ SMTP (ví dụ: smtp.gmail.com)',
            'ask_smtp_port' => 'Cổng SMTP',
            'ask_smtp_username' => 'Tên đăng nhập SMTP',
            'ask_smtp_password' => 'Mật khẩu SMTP',
            'ask_mailgun_domain' => 'Tên miền Mailgun',
            'ask_mailgun_endpoint' => 'Điểm cuối Mailgun',
            'ask_mailgun_secret' => 'Khóa bí mật Mailgun',
            'ask_mandrill_secret' => 'Khóa bí mật Mandrill',
            'ask_postmark_username' => 'Khóa API Postmark',
            'ask_driver' => 'Trình điều khiển nào sẽ được sử dụng để gửi email?',
            'ask_mail_from' => 'Địa chỉ email gửi đi',
            'ask_mail_name' => 'Tên người gửi hiển thị trong email',
            'ask_encryption' => 'Phương thức mã hóa sử dụng',
        ],
    ],
];
