# AI Studyroom

Ứng dụng ôn thi AI & Application bằng tiếng Việt.

- **34 bài kiến thức**: ý chính, công thức, ví dụ, điểm dễ nhầm.
- **62 câu trắc nghiệm**: chọn phương án để hiện đáp án và lời giải; ôn lại câu sai.
- **96 câu tự luận**: dữ kiện, hình và lời giải từng bước; ghi chú tự lưu.

Tìm kiếm không dấu, lọc chủ đề/tài liệu/trạng thái, đánh dấu đã hiểu, sáng/tối, cỡ chữ lớn, sổ tay công thức và máy tính bài tập.

## Học trực tiếp

https://Qoquetoi666666.github.io/ai-studyroom/

Mở link và chờ báo **Sẵn sàng học offline**. Sau đó có thể mở lại trang trên cùng trình duyệt khi mất mạng. Tiến độ lưu cục bộ, xuất/nhập JSON để chuyển máy; không cần đăng nhập.

Nguồn tham chiếu gồm 10 bài tập Word và 19 bài giảng. BT4/BT5 trùng nội dung, được gộp khi luyện. Các câu luyện thêm được ghi nhãn riêng; câu thiếu dữ kiện có nêu giả thiết. Lời giải được biên soạn để ôn tập, không phải đáp án chính thức.

Bản web không đưa lên các tệp DOCX/PPTX/PDF nguyên bản. Các hình cần cho bài tập được giữ lại trong app. Bộ tài liệu gốc và bản offline một tệp được giữ trên máy người học.

## Chạy cục bộ

Không cần cài thư viện. Dùng một máy chủ web tĩnh, ví dụ:

```sh
python -m http.server 8080
```

Mở http://localhost:8080. GitHub Pages phục vụ nhánh `main`, thư mục gốc. Toàn bộ giao diện và dữ liệu là tệp tĩnh, không có API bên ngoài, quảng cáo hoặc phân tích người dùng.
