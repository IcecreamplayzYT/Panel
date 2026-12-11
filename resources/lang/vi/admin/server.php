<?php

return [
    'exceptions' => [
        'no_new_default_allocation' => 'Bạn đang cố gắng xóa phân bổ mặc định cho máy chủ này nhưng không có phân bổ dự phòng nào để sử dụng.',
        'marked_as_failed' => 'Máy chủ này đã được đánh dấu là cài đặt trước đó thất bại. Không thể chuyển đổi trạng thái hiện tại ở trạng thái này.',
        'skipping_install_script' => 'Máy chủ này được cấu hình để bỏ qua tập lệnh cài đặt của egg. Không thể cài đặt lại cho đến khi cài đặt đó bị tắt.',
        'bad_variable' => 'Đã xảy ra lỗi xác thực với biến :name.',
        'daemon_exception' => 'Đã xảy ra ngoại lệ khi cố gắng giao tiếp với daemon dẫn đến mã phản hồi HTTP/:code. Ngoại lệ này đã được ghi nhật ký. (ID yêu cầu: :request_id)',
        'default_allocation_not_found' => 'Không tìm thấy phân bổ mặc định được yêu cầu trong các phân bổ của máy chủ này.',
    ],
    'alerts' => [
        'startup_changed' => 'Cấu hình khởi động cho máy chủ này đã được cập nhật. Nếu nest hoặc egg của máy chủ này đã bị thay đổi, quá trình cài đặt lại sẽ diễn ra ngay bây giờ.',
        'server_deleted' => 'Máy chủ đã được xóa thành công khỏi hệ thống.',
        'server_created' => 'Máy chủ đã được tạo thành công trên panel. Vui lòng đợi vài phút để daemon hoàn tất việc cài đặt máy chủ này.',
        'build_updated' => 'Chi tiết cấu hình tài nguyên cho máy chủ này đã được cập nhật. Một số thay đổi có thể yêu cầu khởi động lại để có hiệu lực.',
        'suspension_toggled' => 'Trạng thái đình chỉ của máy chủ đã được đổi thành :status.',
        'rebuild_on_boot' => 'Máy chủ này đã được đánh dấu là cần xây dựng lại Docker Container. Việc này sẽ diễn ra vào lần khởi động máy chủ tiếp theo.',
        'install_toggled' => 'Trạng thái cài đặt cho máy chủ này đã được chuyển đổi.',
        'server_reinstalled' => 'Máy chủ này đã được đưa vào hàng đợi để cài đặt lại bắt đầu ngay bây giờ.',
        'details_updated' => 'Chi tiết máy chủ đã được cập nhật thành công.',
        'docker_image_updated' => 'Đã thay đổi thành công Docker image mặc định để sử dụng cho máy chủ này. Cần khởi động lại để áp dụng thay đổi này.',
        'node_required' => 'Bạn phải cấu hình ít nhất một node trước khi có thể thêm máy chủ vào panel này.',
        'transfer_nodes_required' => 'Bạn phải cấu hình ít nhất hai node trước khi có thể chuyển máy chủ.',
        'transfer_started' => 'Quá trình chuyển máy chủ đã được bắt đầu.',
        'transfer_not_viable' => 'Node bạn đã chọn không có đủ dung lượng ổ đĩa hoặc bộ nhớ khả dụng để chứa máy chủ này.',
    ],
];
