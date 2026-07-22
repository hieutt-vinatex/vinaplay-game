# Quy trình sử dụng Claude Code được khuyến nghị

Quan điểm quan trọng nhất:

> **Không cập nhật `AGENTS.md` hoặc `CLAUDE.md` sau mọi thay đổi code.**

Hai file này không phải changelog. Chỉ cập nhật khi thay đổi vừa thực hiện làm thay đổi một **sự thật ổn định của dự án**, một **quy ước lâu dài**, hoặc một **quy trình mà Claude phải tuân thủ trong các phiên sau**.

Claude Code đọc `CLAUDE.md`, không tự động đọc `AGENTS.md`. Cấu hình của bạn hoạt động vì `CLAUDE.md` có `@AGENTS.md`; nội dung import được nạp cùng `CLAUDE.md` khi bắt đầu phiên. ([Claude Platform Docs][1])

---

# 1. Cách xác định chính xác file cần cập nhật

Dùng cây quyết định này:

```text
Thay đổi vừa thực hiện có cần Claude nhớ trong các nhiệm vụ tương lai không?
│
├── Không
│   └── Không cập nhật AGENTS.md hoặc CLAUDE.md
│
└── Có
    │
    ├── Đây là sự thật, kiến trúc hoặc quy tắc chung của dự án?
    │   └── Cập nhật AGENTS.md
    │
    ├── Đây là cách riêng Claude Code phải làm việc?
    │   └── Cập nhật CLAUDE.md
    │
    ├── Chỉ đúng với máy hoặc môi trường cá nhân của bạn?
    │   └── Cập nhật CLAUDE.local.md
    │
    ├── Chỉ áp dụng cho một thư mục hoặc loại file?
    │   └── Cập nhật .claude/rules/<chủ-đề>.md
    │
    └── Là một quy trình nhiều bước được dùng lặp lại?
        └── Tạo .claude/skills/<tên-skill>/SKILL.md
```

Claude Code hỗ trợ rule theo đường dẫn trong `.claude/rules/`, chỉ nạp khi Claude làm việc với các file phù hợp. Những checklist hoặc quy trình nhiều bước nên được chuyển thành skill thay vì làm `CLAUDE.md` ngày càng dài. ([Claude Platform Docs][1])

## Bảng phân loại thực tế

| Nội dung thay đổi                                     | Nơi cập nhật                           |
| ----------------------------------------------------- | -------------------------------------- |
| Kiến trúc dự án                                       | `AGENTS.md`                            |
| Cấu trúc thư mục quan trọng                           | `AGENTS.md`                            |
| Source of truth thay đổi                              | `AGENTS.md`                            |
| Script build, lint, test thay đổi                     | `AGENTS.md`                            |
| Công nghệ hoặc package manager thay đổi               | `AGENTS.md`                            |
| API route hoặc luồng client → server thay đổi         | `AGENTS.md`                            |
| Tên biến môi trường thay đổi                          | `AGENTS.md`                            |
| Quy ước state, props, component thay đổi              | `AGENTS.md`                            |
| Khi nào Claude phải dùng Plan Mode                    | `CLAUDE.md`                            |
| Những hành động Claude phải hỏi trước                 | `CLAUDE.md`                            |
| Công cụ Claude nên sử dụng                            | `CLAUDE.md`                            |
| Cách Claude kiểm tra diff và báo cáo                  | `CLAUDE.md`                            |
| PowerShell, đường dẫn máy cá nhân                     | `CLAUDE.local.md`                      |
| Quy tắc chỉ áp dụng cho `server.ts` hoặc `src/api/**` | `.claude/rules/server.md`              |
| Quy trình “thêm một trò chơi mới” gồm nhiều bước      | `.claude/skills/add-game/SKILL.md`     |
| Sửa màu, khoảng cách, text của một nút                | Không cập nhật instruction             |
| Sửa một lỗi cục bộ không thay đổi kiến trúc           | Không cập nhật instruction             |
| Lịch sử thay đổi phiên bản                            | `CHANGELOG.md`, không phải instruction |
| Hướng dẫn sử dụng tính năng                           | `README.md` hoặc `docs/`               |

---

# 2. Quy trình chung trước mỗi công việc

## Bước 1: kiểm tra trạng thái dự án

Tại thư mục gốc:

```powershell
git status --short
```

Mục đích là biết trước đang có những thay đổi nào của bạn, tránh để Claude ghi đè hoặc trộn lẫn với công việc mới.

## Bước 2: mở Claude Code đúng thư mục

```powershell
cd C:\duong-dan\VINAPLAY-GAME
claude
```

Khi chuyển sang một công việc không liên quan đến công việc trước, chạy:

```text
/clear
```

`/clear` tạo context mới cho nhiệm vụ mới nhưng vẫn nạp lại project memory và project instructions. Anthropic khuyến nghị dùng `/clear` giữa các công việc không liên quan để tránh context cũ làm nhiễu nhiệm vụ mới. ([Claude][2])

## Bước 3: kiểm tra instruction đã được nạp

```text
/context
```

Phần `Memory files` cần có `CLAUDE.md`.

Sau đó hỏi:

```text
Không chỉnh sửa bất kỳ file nào.

Hãy tóm tắt:
1. Các source of truth của dự án.
2. Những đường dẫn không được chỉnh sửa.
3. Khi nào phải dùng Plan Mode.
4. Những hành động nào phải hỏi tôi trước.
5. Các lệnh xác thực phải chạy.
6. Dự án hiện có test framework hay không.
```

Nếu câu trả lời khớp với `AGENTS.md` và `CLAUDE.md`, instruction đã được nạp đúng.

---

# 3. Quy trình cho một công việc nhỏ

## Thế nào là công việc nhỏ?

Với VINAPLAY, nên coi là công việc nhỏ khi đáp ứng toàn bộ các điều kiện:

* Chỉ tác động khoảng một hoặc hai file mã nguồn.
* Không thay đổi `src/types.ts`.
* Không thay đổi props dùng chung do `App.tsx` quản lý.
* Không thay đổi route hoặc request/response trong `server.ts`.
* Không thay đổi dependency.
* Không thay đổi biến môi trường.
* Không thay đổi cấu trúc hoặc luồng dữ liệu chung.
* Không tác động đồng thời frontend và server.

Ví dụ:

* Sửa lỗi đóng modal.
* Thay nội dung một nhãn giao diện.
* Sửa animation của một component.
* Sửa điều kiện bật âm thanh.
* Sửa lỗi cục bộ trong một component.

## Prompt thực hiện công việc nhỏ

```text
Nhiệm vụ:
[Mô tả chính xác lỗi hoặc thay đổi cần thực hiện]

Đây là một thay đổi nhỏ và có phạm vi giới hạn.

Trước khi sửa:
1. Đọc các file liên quan.
2. Xác định nguyên nhân hoặc vị trí cần thay đổi.
3. Cho biết dự kiến sửa những file nào.
4. Kiểm tra các thay đổi Git đang tồn tại và không ghi đè thay đổi không thuộc nhiệm vụ.

Khi thực hiện:
- Chỉ sửa phần cần thiết.
- Không refactor hoặc định dạng lại phần không liên quan.
- Không sửa AGENTS.md hoặc CLAUDE.md trong bước triển khai này.

Sau khi sửa:
1. Đọc lại các vùng đã thay đổi.
2. Chạy các lệnh xác thực theo AGENTS.md.
3. Báo cáo chính xác file đã sửa và kết quả lệnh.
4. Đánh giá xem thay đổi này có làm lỗi thời AGENTS.md hoặc CLAUDE.md hay không.
5. Chưa cập nhật instruction file cho đến khi tôi phê duyệt.
```

Điểm quan trọng là tách thành hai việc:

```text
Việc 1: sửa code
Việc 2: đánh giá ảnh hưởng đến instruction
```

Không nên để Claude vừa sửa code vừa tự động thêm các rule mới, vì nó có thể ghi lại thiết kế dự kiến thay vì trạng thái thực tế sau cùng.

---

# 4. Quy trình cho một công việc lớn

## Thế nào là công việc lớn?

Chỉ cần có một trong các điều kiện sau thì nên coi là công việc lớn:

* Thay đổi `src/types.ts`.
* Thay đổi shared props hoặc shared state trong `App.tsx`.
* Thay đổi route, request hoặc response trong `server.ts`.
* Thay đổi dependency.
* Thay đổi biến môi trường.
* Thêm kết nối client → server.
* Thay đổi cách lưu dữ liệu.
* Tác động từ ba file mã nguồn trở lên.
* Tác động nhiều component.
* Tác động đồng thời frontend và backend.
* Thêm một trò chơi mới.
* Thay đổi kiến trúc hoặc luồng điều hướng.
* Refactor lớn.

## Bước 1: bắt đầu bằng Plan Mode

Có thể khởi động trực tiếp:

```powershell
claude --permission-mode plan
```

Hoặc trong phiên hiện tại, dùng `Shift+Tab` để chuyển sang Plan Mode.

Trong Plan Mode, Claude có thể đọc và phân tích nhưng không chỉnh sửa file cho đến khi bạn phê duyệt kế hoạch. ([Claude Platform Docs][3])

## Bước 2: yêu cầu khảo sát trước

```text
Nhiệm vụ lớn:
[Mô tả chức năng hoặc nâng cấp]

Hiện tại chỉ khảo sát và lập kế hoạch. Không chỉnh sửa file.

Hãy:
1. Đọc AGENTS.md và CLAUDE.md.
2. Đọc toàn bộ source of truth liên quan.
3. Tìm tất cả call site của type, prop, callback, route hoặc state bị tác động.
4. Kiểm tra các thay đổi Git đang tồn tại.
5. Xác định chính xác các file cần sửa.
6. Chỉ ra các rủi ro và phần có thể ảnh hưởng ngoài phạm vi.
7. Xác định có thay đổi dependency, API contract, biến môi trường hoặc shared type hay không.
8. Đề xuất lệnh xác thực.
9. Đánh giá sơ bộ xem sau khi triển khai có thể phải cập nhật:
   - AGENTS.md;
   - CLAUDE.md;
   - CLAUDE.local.md;
   - .claude/rules/;
   - README.md hoặc tài liệu khác.

Kế hoạch phải tách thành các bước nhỏ và có tiêu chí hoàn thành cho từng bước.
Chờ tôi phê duyệt trước khi viết code.
```

## Bước 3: xem xét kế hoạch

Trước khi đồng ý, kiểm tra:

* Claude đã đọc đủ file chưa?
* Có định sửa file ngoài phạm vi không?
* Có định thêm package không?
* Có thay đổi API hoặc shared type không?
* Có định sửa `dist/`, `node_modules/` hoặc `package-lock.json` không?
* Có lệnh xác thực phù hợp không?
* Có ghi nhận thay đổi hiện có của bạn không?

Sau đó phê duyệt rõ ràng:

```text
Tôi phê duyệt kế hoạch với các giới hạn sau:

- Không thêm hoặc nâng cấp dependency.
- Không sửa ngoài các file đã liệt kê.
- Không sửa AGENTS.md và CLAUDE.md trong giai đoạn triển khai.
- Sau mỗi giai đoạn, báo cáo ngắn gọn thay đổi đã thực hiện.
- Chỉ cập nhật instruction file sau khi code hoàn tất và validation thành công.
```

## Bước 4: triển khai và xác thực

Claude thực hiện code, sau đó chạy theo rule hiện tại của bạn:

```powershell
npm run lint
npm run build
```

`npm run build` chỉ chạy khi phạm vi thay đổi yêu cầu theo `AGENTS.md`.

Sau đó yêu cầu:

```text
Trước khi báo cáo hoàn thành:

1. Chạy `git status --short`.
2. Đọc toàn bộ diff liên quan.
3. Kiểm tra có thay đổi ngoài phạm vi không.
4. Kiểm tra tất cả call site đã được cập nhật chưa.
5. Báo cáo chính xác từng lệnh đã chạy và kết quả thực tế.
6. Chưa cập nhật AGENTS.md hoặc CLAUDE.md.
```

---

# 5. Bước quan trọng nhất: Instruction Impact Review

Sau khi code đã hoàn tất và được kiểm tra, dùng prompt này:

```text
Thực hiện Instruction Impact Review.

Không chỉnh sửa bất kỳ file nào trong bước này.

Hãy đọc:
- `git diff`;
- AGENTS.md;
- CLAUDE.md;
- package.json;
- các source of truth bị thay đổi trong nhiệm vụ vừa rồi.

Đối với từng thay đổi thực tế, hãy phân loại vào đúng một nhóm:

A. Cần cập nhật AGENTS.md
B. Cần cập nhật CLAUDE.md
C. Cần cập nhật CLAUDE.local.md
D. Cần tạo hoặc cập nhật .claude/rules/
E. Cần cập nhật README.md hoặc tài liệu chức năng
F. Không cần cập nhật tài liệu hoặc instruction

Chỉ đề xuất cập nhật AGENTS.md hoặc CLAUDE.md khi thay đổi:
- là sự thật ổn định của dự án;
- có ích cho các nhiệm vụ trong tương lai;
- không thể dễ dàng suy ra trực tiếp từ code;
- hoặc thay thế một nội dung hiện đã lỗi thời.

Với mỗi đề xuất, trình bày:
1. Sự thật hoặc quy tắc nào đã thay đổi.
2. Bằng chứng từ code hoặc cấu hình.
3. File đích chính xác.
4. Tiêu đề hoặc mục cần sửa.
5. Nội dung cũ cần xóa hoặc thay thế.
6. Nội dung mới được đề xuất.
7. Lý do không đưa nội dung đó vào file khác.

Không được đề xuất ghi trùng cùng một nội dung trong AGENTS.md và CLAUDE.md.
```

Prompt này buộc Claude phải **phân loại trước, chỉnh sửa sau**.

---

# 6. Cách phê duyệt cập nhật đúng file

## Trường hợp chỉ cần cập nhật `AGENTS.md`

```text
Tôi phê duyệt các đề xuất A1 và A2.

Chỉ cập nhật AGENTS.md.

Yêu cầu:
- Dựa trên trạng thái code thực tế hiện tại.
- Thay thế nội dung lỗi thời, không chỉ thêm nội dung mới ở cuối.
- Không ghi lịch sử triển khai.
- Không ghi chi tiết có thể dễ dàng đọc trực tiếp từ code.
- Không thay đổi CLAUDE.md.
- Không lặp lại rule đã có.
- Giữ nguyên cấu trúc Markdown và thuật ngữ kỹ thuật.
- Sau khi sửa, hiển thị diff chỉ của AGENTS.md.
```

## Trường hợp chỉ cần cập nhật `CLAUDE.md`

```text
Tôi phê duyệt đề xuất B1.

Chỉ cập nhật CLAUDE.md.

Yêu cầu:
- Giữ `@AGENTS.md` ở đầu file.
- Chỉ thêm quy tắc dành riêng cho Claude Code.
- Không sao chép nội dung đã có trong AGENTS.md.
- Thay thế rule lỗi thời thay vì tạo rule mâu thuẫn.
- Giữ nội dung ngắn gọn, cụ thể và có thể kiểm chứng.
- Sau khi sửa, hiển thị diff chỉ của CLAUDE.md.
```

## Trường hợp cần cập nhật cả hai

Thứ tự nên là:

```text
1. Cập nhật AGENTS.md trước.
2. Cập nhật CLAUDE.md sau.
3. Đảm bảo CLAUDE.md không lặp lại AGENTS.md.
```

Prompt:

```text
Cập nhật instruction theo thứ tự:

1. AGENTS.md:
   - cập nhật sự thật và quy tắc chung của dự án;
   - xóa hoặc thay thế nội dung đã lỗi thời.

2. CLAUDE.md:
   - chỉ cập nhật hành vi riêng của Claude Code;
   - không lặp lại nội dung trong AGENTS.md.

Không sửa file nào khác.
Cuối cùng chạy:
`git diff -- AGENTS.md CLAUDE.md`

Báo cáo từng thay đổi và lý do đặt nó vào file tương ứng.
```

---

# 7. Sau khi cập nhật instruction phải nạp lại

`CLAUDE.md` ở project root được đọc khi bắt đầu context. Nếu sửa giữa phiên, phiên hiện tại vẫn dùng bản đã được nạp trước đó. Nội dung mới chỉ được áp dụng sau `/clear`, `/compact` hoặc khởi động lại; với nhiệm vụ mới, `/clear` là lựa chọn sạch hơn. Điều này cũng áp dụng thực tế cho `AGENTS.md` vì nó được import vào root `CLAUDE.md` lúc nạp instruction. ([Claude][4])

Sau khi sửa:

```powershell
git diff -- AGENTS.md CLAUDE.md
```

Trong Claude Code:

```text
/clear
/context
```

Sau đó kiểm tra lại:

```text
Không chỉnh sửa file nào.

Hãy tóm tắt các instruction hiện đang hoạt động, tập trung vào:
1. Kiến trúc hoặc source of truth vừa thay đổi.
2. Quy tắc mới trong AGENTS.md.
3. Quy tắc riêng của Claude Code.
4. Các lệnh xác thực.
5. Những hành động phải hỏi trước.
```

---

# 8. Ví dụ trực tiếp với VINAPLAY

| Thay đổi                                                  | Có cập nhật không? | File                               |
| --------------------------------------------------------- | -----------------: | ---------------------------------- |
| Sửa màu nút “Chơi ngay”                                   |              Không | Không file instruction nào         |
| Sửa lỗi modal không đóng                                  |              Không | Không file instruction nào         |
| Thêm một component nhỏ nhưng giữ nguyên kiến trúc         |       Thường không | Không file instruction nào         |
| Thêm trò chơi thứ hai có thể chơi được                    |                 Có | `AGENTS.md`                        |
| Đổi danh sách game từ dữ liệu tĩnh sang API               |                 Có | `AGENTS.md`                        |
| Frontend bắt đầu gọi `/api/gemini/play`                   |                 Có | `AGENTS.md`                        |
| Thay đổi JSON request/response của Gemini API             |                 Có | `AGENTS.md`                        |
| Thêm `npm test` và Vitest                                 |                 Có | `AGENTS.md`                        |
| Đổi từ npm sang pnpm                                      |                 Có | `AGENTS.md`                        |
| Thêm biến môi trường mới                                  |                 Có | `AGENTS.md`                        |
| Quy định mọi thay đổi API phải dùng Plan Mode             |                 Có | `CLAUDE.md`                        |
| Quy định Claude phải chạy `/code-review` sau thay đổi lớn |                 Có | `CLAUDE.md`                        |
| Máy cá nhân chuyển từ PowerShell sang WSL                 |                 Có | `CLAUDE.local.md`                  |
| Quy tắc riêng cho `server.ts` và API                      |                 Có | `.claude/rules/server.md`          |
| Checklist lặp lại để thêm một game mới                    |                 Có | `.claude/skills/add-game/SKILL.md` |

## Ví dụ: thêm trò chơi thứ hai

Sau khi chức năng hoàn thành, `AGENTS.md` có thể cần cập nhật:

* `Project overview`: không còn nói chỉ có một trò chơi có thể chơi.
* `Repository structure`: thêm component mới nếu nó là thành phần kiến trúc đáng chú ý.
* `Sources of truth`: thêm file mới nếu nó trở thành nguồn tham chiếu chính.
* `Component and state-management conventions`: cập nhật nếu luồng state đã thay đổi.
* `Validation`: cập nhật nếu có thêm test hoặc command mới.

`CLAUDE.md` chỉ cần cập nhật nếu công việc này làm phát sinh một quy trình riêng cho Claude, chẳng hạn:

```markdown
- Sử dụng Plan Mode khi thêm một game mới hoặc thay đổi cơ chế chuyển đổi giữa các game.
```

Không nên sao chép toàn bộ mô tả game mới vào `CLAUDE.md`.

---

# 9. Hai đoạn rule nên bổ sung vào dự án hiện tại

## Thêm vào `AGENTS.md`

```markdown
## Bảo trì các tệp hướng dẫn

- Không cập nhật `AGENTS.md` chỉ để ghi lại lịch sử của một nhiệm vụ hoặc liệt kê mọi thay đổi code.
- Chỉ cập nhật tệp này khi trạng thái code thực tế làm thay đổi một sự thật ổn định, kiến trúc,
  source of truth, quy ước, command xác thực hoặc giới hạn áp dụng cho tất cả coding agent.
- Khi một nội dung hiện có trở nên lỗi thời, hãy thay thế hoặc xóa nội dung đó thay vì thêm một
  quy tắc mới gây mâu thuẫn.
- Các quy tắc chỉ dành riêng cho một công cụ phải nằm trong tệp riêng của công cụ đó và không được
  lặp lại ở đây.
- Chi tiết sử dụng tính năng, lịch sử thay đổi và quyết định thiết kế dài phải nằm trong `README.md`,
  `CHANGELOG.md`, tài liệu trong `docs/` hoặc ADR phù hợp.
- Trước khi đề xuất cập nhật tệp này, phải đối chiếu với code, cấu hình và `git diff` thực tế.
```

## Thêm vào `CLAUDE.md`

```markdown
## Đánh giá ảnh hưởng đến instruction

- Không tự động chỉnh sửa `AGENTS.md` hoặc `CLAUDE.md` trong khi đang phân tích, lập kế hoạch hoặc
  triển khai code, trừ khi người dùng yêu cầu rõ ràng.
- Sau khi code hoàn tất và validation đã chạy, hãy đánh giá riêng xem thay đổi có làm lỗi thời một
  instruction hiện có hoặc tạo ra một quy tắc ổn định cho các nhiệm vụ tương lai hay không.
- Đưa sự thật và quy tắc chung của dự án vào `AGENTS.md`; chỉ đưa hành vi dành riêng cho Claude Code
  vào `CLAUDE.md`. Không ghi trùng cùng một nội dung trong cả hai file.
- Trước khi chỉnh sửa instruction file, hãy trình bày file đích, mục cần thay đổi, nội dung cũ,
  nội dung mới và bằng chứng từ code; chờ người dùng phê duyệt.
- Nếu không có sự thật hoặc quy trình ổn định nào thay đổi, hãy báo rõ rằng không cần cập nhật
  instruction file.
- Sau khi sửa project-root `CLAUDE.md` hoặc file được import từ nó, nhắc người dùng chạy `/clear`
  hoặc mở phiên mới để nạp instruction mới.
```

---

# Quy trình chuẩn nên ghi nhớ

```text
1. /clear nếu chuyển sang nhiệm vụ mới
2. /context để kiểm tra instruction
3. Kiểm tra git status
4. Phân loại công việc nhỏ hay lớn
5. Công việc lớn → Plan Mode
6. Đọc source of truth và call site
7. Phê duyệt kế hoạch
8. Sửa code, chưa sửa instruction
9. Chạy validation
10. Review diff
11. Thực hiện Instruction Impact Review
12. Phân loại AGENTS / CLAUDE / local / rules / skill / không cập nhật
13. Bạn phê duyệt đề xuất cụ thể
14. Claude chỉ sửa đúng instruction file được duyệt
15. Kiểm tra diff của instruction
16. /clear
17. /context và xác nhận instruction mới
```

Nguyên tắc chốt: **`AGENTS.md` mô tả dự án; `CLAUDE.md` điều khiển cách Claude Code làm việc; thay đổi code thông thường không mặc nhiên thuộc về cả hai file.**

[1]: https://docs.anthropic.com/en/docs/claude-code/memory "How Claude remembers your project - Claude Code Docs"
[2]: https://code.claude.com/docs/en/best-practices?utm_source=chatgpt.com "Best practices for Claude Code"
[3]: https://docs.anthropic.com/en/docs/claude-code/common-workflows "Common workflows - Claude Code Docs"
[4]: https://code.claude.com/docs/en/prompt-caching?utm_source=chatgpt.com "How Claude Code uses prompt caching"




<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/1f3f1dae-b9ed-47c5-abfb-bd9b69402ac9

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
