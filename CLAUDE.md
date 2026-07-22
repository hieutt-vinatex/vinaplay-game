@AGENTS.md

# Các quy tắc dành riêng cho Claude Code

Các quy tắc dùng chung nằm trong `AGENTS.md` và đã được nạp ở trên. Những quy tắc dưới đây chỉ áp dụng cho Claude Code.

## Phương thức làm việc

- Đọc các tệp liên quan trước khi chỉnh sửa bất kỳ nội dung nào. Tuyệt đối không chỉnh sửa một tệp mà bạn chưa đọc trong phiên làm việc này.
- Sử dụng Plan Mode cho các công việc lớn hoặc có ảnh hưởng xuyên suốt nhiều phần: những thay đổi tác động đến `src/types.ts`, các props do `App.tsx` quản lý, các route trong `server.ts`, hoặc nhiều hơn hai component. Trình bày kế hoạch và nhận được sự phê duyệt trước khi viết mã.
- Nếu người dùng chỉ yêu cầu phân tích, giải thích hoặc đánh giá, không được chỉnh sửa bất kỳ tệp nào.

## Phải hỏi trước khi

- thêm, xóa hoặc nâng cấp một dependency;
- xóa hoặc đổi tên một tệp;
- thay đổi một hợp đồng API — bao gồm các route trong `server.ts` hoặc cấu trúc request/response — hay một kiểu dữ liệu dùng chung;
- thêm, đổi tên hoặc xóa một biến môi trường;
- thực hiện bất kỳ đợt refactor nào có phạm vi lớn hơn nhiệm vụ mà người dùng yêu cầu.

## Sau khi chỉnh sửa

- Tự kiểm tra lại phần khác biệt do mình tạo ra trước khi báo cáo (`git diff` nếu kho mã đang được Git quản lý; bản làm việc hiện tại không được Git quản lý, vì vậy thay vào đó hãy đọc lại các khu vực đã thay đổi).
- Chạy `npm run lint` (`tsc --noEmit`) và chạy `npm run build` khi thay đổi có ảnh hưởng đến quá trình build hoặc bundle máy chủ.
- Báo cáo chính xác các lệnh đã chạy và kết quả thực tế của chúng. Tuyệt đối không tuyên bố rằng một nội dung hoạt động, build thành công hoặc vượt qua bước kiểm tra kiểu nếu bạn chưa thực sự chạy lệnh tương ứng và thấy lệnh đó thành công.

## Ghi chú về công cụ

- Shell tại đây là PowerShell trên Windows: `npm run clean` sử dụng `rm -rf` nên sẽ thất bại. Nếu cần, hãy xóa `dist/` bằng `Remove-Item -Recurse -Force dist`.
- Sử dụng các công cụ Read/Edit/Write/Grep/Glob thay vì các lệnh shell có chức năng tương đương.