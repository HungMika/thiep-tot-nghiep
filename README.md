# Trình tạo thiệp mời tốt nghiệp

Ứng dụng Next.js giúp tạo thiệp mời tốt nghiệp cá nhân hóa và tải ảnh PNG trực tiếp từ trình duyệt. Có thể thêm tối đa 10 người nhận trong một lượt, tải từng thiệp riêng hoặc tải các thiệp đã tạo dưới dạng ZIP.

## Bắt đầu

Cần Node.js và pnpm.

```bash
pnpm install
pnpm dev
```

Mở [http://localhost:3000](http://localhost:3000).

## Lệnh phát triển

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

## Cách ứng dụng hoạt động

- Nhập tên người tốt nghiệp, ngày tổ chức, cùng các thông tin tùy chọn như trường, địa điểm và liên kết Google Maps.
- Ngày được nhập dưới dạng `YYYY-MM-DD` và hiển thị trên thiệp theo dạng `DD/MM/YYYY`; đây là nội dung tĩnh, không có giờ hoặc đếm ngược.
- Có thể tải ảnh PNG, JPG/JPEG hoặc WebP tối đa 15 MB lên làm nền. Ảnh được đọc, xử lý và dùng để tạo thiệp ngay trên thiết bị; quy trình này không tải ảnh lên máy chủ.
- Điều chỉnh vị trí và độ phóng đại ảnh, xem trước thiệp, rồi tạo tối đa 10 ảnh PNG. Nếu một ảnh bị lỗi, các ảnh tạo thành công vẫn có thể tải xuống.
- Thiệp được dựng bằng cùng một mẫu DOM cho phần xem trước và xuất ảnh. Kích thước PNG được cấu hình là 1260 × 1890 px; ZIP được tạo trong trình duyệt.

Ứng dụng không yêu cầu tài khoản và không lưu dự án sau khi đóng hoặc tải lại trang.

## Cấu trúc chính

- `src/features/invitation-maker/domain/`: kiểu dữ liệu, định dạng, kiểm tra đầu vào và tên tệp.
- `src/features/invitation-maker/templates/`: định nghĩa mẫu thiệp.
- `src/features/invitation-maker/components/`: biểu mẫu, điều khiển ảnh nền, danh sách người nhận và mẫu DOM dùng chung.
- `src/features/invitation-maker/lib/`: xử lý ảnh, dựng PNG và tạo ZIP ở phía trình duyệt.
- `docs/GRADUATION_INVITATION_REBUILD_SPEC.md`: đặc tả sản phẩm và kiến trúc có hiệu lực.
- `docs/legacy/`: tài liệu của ứng dụng cũ, được lưu làm tư liệu lịch sử.

Không có tích hợp Google Sheets, đăng nhập, cơ sở dữ liệu, API tải ảnh hay lưu trữ dự án phía máy chủ.
