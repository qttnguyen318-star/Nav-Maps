# Lối Rẽ
## Đưa lên GitHub (Git Bash, trong thư mục này)
Tạo repo trống trên github.com rồi chạy:

    git init -b main && git add . && git commit -m v1
    git remote add origin https://github.com/TEN_BAN/loire.git && git push -u origin main

Tab Actions -> build -> tải artifact `loire`.

## Trên điện thoại
1. Cài APK, cấp quyền vị trí. Gadgetbridge sẽ mở file rpk: bấm cài.
2. Bấm "Địa chỉ đồng hồ", nhập địa chỉ Bluetooth xem trong Gadgetbridge.
3. Cần bản Gadgetbridge có lệnh SEND_WATCH_APP_MESSAGE (gộp 11/2026). Bật cho phép điều khiển qua Intent API nếu có.
4. Chọn điểm đến, bấm "Chạy thử" để test đồng hồ tại chỗ, "Bắt đầu" để đi thật.

## Giới hạn bản 1
Giữ app mở và màn hình sáng khi đi. Máy chủ bản đồ, tìm kiếm, định tuyến là dịch vụ công cộng, chỉ dùng cá nhân. Mỗi lần CI build ký khác nhau: gỡ APK cũ trước khi cài bản mới.
