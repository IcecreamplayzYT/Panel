<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => 'Đăng nhập thất bại',
        'success' => 'Đã đăng nhập',
        'password-reset' => 'Đặt lại mật khẩu',
        'reset-password' => 'Đã yêu cầu đặt lại mật khẩu',
        'checkpoint' => 'Đã yêu cầu xác thực hai yếu tố',
        'recovery-token' => 'Đã sử dụng mã khôi phục hai yếu tố',
        'token' => 'Đã vượt qua thử thách hai yếu tố',
        'ip-blocked' => 'Đã chặn yêu cầu từ địa chỉ IP không có trong danh sách cho :identifier',
        'sftp' => [
            'fail' => 'Đăng nhập SFTP thất bại',
        ],
    ],
    'user' => [
        'user' => [
            'create' => 'Đã tạo người dùng mới :email',
        ],
        'account' => [
            'email-changed' => 'Đã đổi email từ :old sang :new',
            'password-changed' => 'Đã đổi mật khẩu',
        ],
        'api-key' => [
            'create' => 'Đã tạo khóa API mới :identifier',
            'delete' => 'Đã xóa khóa API :identifier',
        ],
        'ssh-key' => [
            'create' => 'Đã thêm khóa SSH :fingerprint vào tài khoản',
            'delete' => 'Đã xóa khóa SSH :fingerprint khỏi tài khoản',
        ],
        'two-factor' => [
            'create' => 'Đã bật xác thực hai yếu tố',
            'delete' => 'Đã tắt xác thực hai yếu tố',
        ],
    ],
    'server' => [
        'reinstall' => 'Đã cài đặt lại máy chủ',
        'console' => [
            'command' => 'Đã thực thi ":command" trên máy chủ',
        ],
        'power' => [
            'start' => 'Đã khởi động máy chủ',
            'stop' => 'Đã dừng máy chủ',
            'restart' => 'Đã khởi động lại máy chủ',
            'kill' => 'Đã buộc dừng tiến trình máy chủ',
        ],
        'backup' => [
            'download' => 'Đã tải xuống bản sao lưu :name',
            'delete' => 'Đã xóa bản sao lưu :name',
            'restore' => 'Đã khôi phục bản sao lưu :name (đã xóa tệp: :truncate)',
            'restore-complete' => 'Đã hoàn tất khôi phục bản sao lưu :name',
            'restore-failed' => 'Không thể hoàn tất khôi phục bản sao lưu :name',
            'start' => 'Đã bắt đầu bản sao lưu mới :name',
            'complete' => 'Đã đánh dấu bản sao lưu :name là hoàn tất',
            'fail' => 'Đã đánh dấu bản sao lưu :name là thất bại',
            'lock' => 'Đã khóa bản sao lưu :name',
            'unlock' => 'Đã mở khóa bản sao lưu :name',
        ],
        'database' => [
            'create' => 'Đã tạo cơ sở dữ liệu mới :name',
            'rotate-password' => 'Đã đổi mật khẩu cho cơ sở dữ liệu :name',
            'delete' => 'Đã xóa cơ sở dữ liệu :name',
        ],
        'file' => [
            'compress_one' => 'Đã nén :directory:files.0',
            'compress_other' => 'Đã nén :count tệp trong :directory',
            'read' => 'Đã xem nội dung của :file',
            'copy' => 'Đã tạo bản sao của :file',
            'create-directory' => 'Đã tạo thư mục :directory:name',
            'decompress' => 'Đã giải nén :files trong :directory',
            'delete_one' => 'Đã xóa :directory:files.0',
            'delete_other' => 'Đã xóa :count tệp trong :directory',
            'download' => 'Đã tải xuống :file',
            'pull' => 'Đã tải tệp từ xa từ :url về :directory',
            'rename_one' => 'Đã đổi tên :directory:files.0.from thành :directory:files.0.to',
            'rename_other' => 'Đã đổi tên :count tệp trong :directory',
            'write' => 'Đã ghi nội dung mới vào :file',
            'upload' => 'Đã bắt đầu tải lên tệp',
            'uploaded' => 'Đã tải lên :directory:file',
        ],
        'sftp' => [
            'denied' => 'Đã chặn truy cập SFTP do thiếu quyền hạn',
            'create_one' => 'Đã tạo :files.0',
            'create_other' => 'Đã tạo :count tệp mới',
            'write_one' => 'Đã sửa đổi nội dung của :files.0',
            'write_other' => 'Đã sửa đổi nội dung của :count tệp',
            'delete_one' => 'Đã xóa :files.0',
            'delete_other' => 'Đã xóa :count tệp',
            'create-directory_one' => 'Đã tạo thư mục :files.0',
            'create-directory_other' => 'Đã tạo :count thư mục',
            'rename_one' => 'Đã đổi tên :files.0.from thành :files.0.to',
            'rename_other' => 'Đã đổi tên hoặc di chuyển :count tệp',
        ],
        'allocation' => [
            'create' => 'Đã thêm :allocation vào máy chủ',
            'notes' => 'Đã cập nhật ghi chú cho :allocation từ ":old" thành ":new"',
            'primary' => 'Đã đặt :allocation làm phân bổ chính của máy chủ',
            'delete' => 'Đã xóa phân bổ :allocation',
        ],
        'schedule' => [
            'create' => 'Đã tạo lịch trình :name',
            'update' => 'Đã cập nhật lịch trình :name',
            'execute' => 'Đã thực thi thủ công lịch trình :name',
            'delete' => 'Đã xóa lịch trình :name',
        ],
        'task' => [
            'create' => 'Đã tạo tác vụ ":action" mới cho lịch trình :name',
            'update' => 'Đã cập nhật tác vụ ":action" cho lịch trình :name',
            'delete' => 'Đã xóa một tác vụ của lịch trình :name',
        ],
        'settings' => [
            'rename' => 'Đã đổi tên máy chủ từ :old thành :new',
            'description' => 'Đã thay đổi mô tả máy chủ từ :old thành :new',
        ],
        'startup' => [
            'edit' => 'Đã thay đổi biến :variable từ ":old" thành ":new"',
            'image' => 'Đã cập nhật Docker Image cho máy chủ từ :old thành :new',
        ],
        'subuser' => [
            'create' => 'Đã thêm :email làm người dùng phụ',
            'update' => 'Đã cập nhật quyền người dùng phụ cho :email',
            'delete' => 'Đã xóa :email khỏi danh sách người dùng phụ',
        ],
    ],
];
