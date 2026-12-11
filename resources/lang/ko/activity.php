<?php

/**
 * Contains all of the translation strings for different activity log
 * events. These should be keyed by the value in front of the colon (:)
 * in the event name. If there is no colon present, they should live at
 * the top level.
 */
return [
    'auth' => [
        'fail' => '로그인 실패',
        'success' => '로그인 성공',
        'password-reset' => '비밀번호 재설정',
        'reset-password' => '비밀번호 재설정 요청됨',
        'checkpoint' => '2단계 인증 요청됨',
        'recovery-token' => '2단계 인증 복구 토큰 사용됨',
        'token' => '2단계 인증 통과',
        'ip-blocked' => ':identifier에 대해 목록에 없는 IP 주소의 요청 차단됨',
        'sftp' => [
            'fail' => 'SFTP 로그인 실패',
        ],
    ],
    'user' => [
        'user' => [
            'create' => '새 사용자 :email 생성됨',
        ],
        'account' => [
            'email-changed' => '이메일이 :old에서 :new(으)로 변경됨',
            'password-changed' => '비밀번호 변경됨',
        ],
        'api-key' => [
            'create' => '새 API 키 :identifier 생성됨',
            'delete' => 'API 키 :identifier 삭제됨',
        ],
        'ssh-key' => [
            'create' => '계정에 SSH 키 :fingerprint 추가됨',
            'delete' => '계정에서 SSH 키 :fingerprint 제거됨',
        ],
        'two-factor' => [
            'create' => '2단계 인증 활성화됨',
            'delete' => '2단계 인증 비활성화됨',
        ],
    ],
    'server' => [
        'reinstall' => '서버 재설치됨',
        'console' => [
            'command' => '서버에서 ":command" 실행됨',
        ],
        'power' => [
            'start' => '서버 시작됨',
            'stop' => '서버 중지됨',
            'restart' => '서버 재시작됨',
            'kill' => '서버 프로세스 강제 종료됨',
        ],
        'backup' => [
            'download' => ':name 백업 다운로드됨',
            'delete' => ':name 백업 삭제됨',
            'restore' => ':name 백업 복원됨 (삭제된 파일: :truncate)',
            'restore-complete' => ':name 백업 복원 완료됨',
            'restore-failed' => ':name 백업 복원 실패',
            'start' => '새 백업 :name 시작됨',
            'complete' => ':name 백업 완료로 표시됨',
            'fail' => ':name 백업 실패로 표시됨',
            'lock' => ':name 백업 잠김',
            'unlock' => ':name 백업 잠금 해제됨',
        ],
        'database' => [
            'create' => '새 데이터베이스 :name 생성됨',
            'rotate-password' => '데이터베이스 :name의 비밀번호 재발급됨',
            'delete' => '데이터베이스 :name 삭제됨',
        ],
        'file' => [
            'compress_one' => ':directory:files.0 압축됨',
            'compress_other' => ':directory에서 :count개 파일 압축됨',
            'read' => ':file 내용 조회됨',
            'copy' => ':file의 사본 생성됨',
            'create-directory' => '디렉터리 :directory:name 생성됨',
            'decompress' => ':directory에서 :files 압축 해제됨',
            'delete_one' => ':directory:files.0 삭제됨',
            'delete_other' => ':directory에서 :count개 파일 삭제됨',
            'download' => ':file 다운로드됨',
            'pull' => ':url에서 :directory(으)로 원격 파일 다운로드됨',
            'rename_one' => ':directory:files.0.from의 이름이 :directory:files.0.to(으)로 변경됨',
            'rename_other' => ':directory에서 :count개 파일 이름 변경됨',
            'write' => ':file에 새 내용 작성됨',
            'upload' => '파일 업로드 시작됨',
            'uploaded' => ':directory:file 업로드됨',
        ],
        'sftp' => [
            'denied' => '권한 부족으로 SFTP 액세스 차단됨',
            'create_one' => ':files.0 생성됨',
            'create_other' => '새 파일 :count개 생성됨',
            'write_one' => ':files.0의 내용 수정됨',
            'write_other' => '파일 :count개의 내용 수정됨',
            'delete_one' => ':files.0 삭제됨',
            'delete_other' => '파일 :count개 삭제됨',
            'create-directory_one' => ':files.0 디렉터리 생성됨',
            'create-directory_other' => '디렉터리 :count개 생성됨',
            'rename_one' => ':files.0.from의 이름이 :files.0.to(으)로 변경됨',
            'rename_other' => '파일 :count개 이름 변경 또는 이동됨',
        ],
        'allocation' => [
            'create' => '서버에 :allocation 추가됨',
            'notes' => ':allocation의 메모가 ":old"에서 ":new"(으)로 업데이트됨',
            'primary' => ':allocation을(를) 기본 서버 할당으로 설정함',
            'delete' => ':allocation 할당 삭제됨',
        ],
        'schedule' => [
            'create' => ':name 일정 생성됨',
            'update' => ':name 일정 업데이트됨',
            'execute' => ':name 일정 수동 실행됨',
            'delete' => ':name 일정 삭제됨',
        ],
        'task' => [
            'create' => ':name 일정에 새 ":action" 작업 생성됨',
            'update' => ':name 일정의 ":action" 작업 업데이트됨',
            'delete' => ':name 일정의 작업 삭제됨',
        ],
        'settings' => [
            'rename' => '서버 이름이 :old에서 :new(으)로 변경됨',
            'description' => '서버 설명이 :old에서 :new(으)로 변경됨',
        ],
        'startup' => [
            'edit' => ':variable 변수가 ":old"에서 ":new"(으)로 변경됨',
            'image' => '서버의 Docker 이미지가 :old에서 :new(으)로 업데이트됨',
        ],
        'subuser' => [
            'create' => ':email이(가) 하위 사용자로 추가됨',
            'update' => ':email의 하위 사용자 권한 업데이트됨',
            'delete' => ':email이(가) 하위 사용자에서 제거됨',
        ],
    ],
];
