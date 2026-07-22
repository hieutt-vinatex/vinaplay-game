# AGENTS.md — VINAPLAY

Tệp hướng dẫn dùng chung cho tất cả các tác nhân AI lập trình làm việc trong kho mã này.
Các tệp dành riêng cho từng công cụ (`CLAUDE.md`, `GEMINI.md`) phải nạp tệp này và không được lặp lại nội dung của nó.

## Tổng quan dự án

VinaPlay là một nền tảng tập trung các trò chơi từ vựng tiếng Việt dạng ứng dụng một trang (`metadata.json`: "Nền tảng trò chơi từ vựng tiếng Việt và mini game giải trí đa người chơi"). Hiện có một trò chơi có thể chơi được: **Nối Từ Ghép Việt** (trò giải đố nối chuỗi âm tiết). Các trò chơi khác trong danh mục chỉ là những thẻ giữ chỗ ("Sắp có").
Ngôn ngữ giao diện là tiếng Việt; mã nguồn, chú thích và các tài liệu này được viết bằng tiếng Anh hoặc kết hợp nhiều ngôn ngữ.

## Ngăn xếp công nghệ

React 19 + TypeScript, Vite 6, Tailwind CSS v4 (thông qua `@tailwindcss/vite`), `motion` cho hiệu ứng chuyển động,
`lucide-react` cho biểu tượng, máy chủ Express 4 (`server.ts`) sử dụng `@google/genai`, được đóng gói bằng esbuild.
Hãy đọc `package.json` để biết phiên bản chính xác — không ghi lặp lại các phiên bản đó ở nơi khác.

## Nguồn tham chiếu chuẩn

- `package.json` — các script và dependency.
- `src/types.ts` — các kiểu miền dùng chung (`Game`, `Room`, `LeaderboardEntry`, `WordMatch`, `DailyQuest`, `CategoryType`).
- `src/App.tsx` — toàn bộ trạng thái dùng xuyên các trang và các hằng dữ liệu khởi tạo.
- `server.ts` — các tuyến HTTP cùng prompt/schema của Gemini.
- `.env.example` — nguồn duy nhất được phép dựa vào để xác định tên biến môi trường.

## Cấu trúc kho mã

```text
index.html          Điểm vào Vite, gắn ứng dụng vào #root, tải /src/main.tsx
server.ts           Máy chủ Express: các tuyến API + Vite middleware (dev) / phục vụ tệp tĩnh từ dist (prod)
src/main.tsx        Điểm gốc React (StrictMode)
src/App.tsx         Component gốc: điều hướng, trạng thái người dùng, dữ liệu khởi tạo, các modal toàn cục
src/types.ts        Các interface/type dùng chung
src/index.css       Chỉ chứa `@import "tailwindcss";`
src/utils/audio.ts  Các hàm hỗ trợ tổng hợp âm thanh bằng Web Audio
src/components/     Header, Sidebar, Dashboard, LobbyRooms, LeaderboardPage, ProfilePage, WordChainGame
assets/             Hiện đang trống — hãy kiểm tra trước khi giả định chức năng của thư mục
```

`node_modules/` là thư mục dependency và `dist/` là đầu ra build được tạo tự động; cả hai đều được Git bỏ qua.

## Trình quản lý package và các lệnh

Dự án sử dụng npm (`package-lock.json` đang tồn tại). Các script chính xác lấy từ `package.json`:

| Lệnh | Chức năng |
| --- | --- |
| `npm install` | Cài đặt các dependency |
| `npm run dev` | Chạy `tsx server.ts` — Express + Vite middleware trên cổng 3000 |
| `npm run build` | Chạy `vite build`, sau đó esbuild đóng gói `server.ts` → `dist/server.cjs` |
| `npm start` | Chạy `node dist/server.cjs` (cần `NODE_ENV=production` để phục vụ nội dung tĩnh) |
| `npm run clean` | Chạy `rm -rf dist` (chỉ dùng được trên POSIX; sẽ thất bại trong cmd.exe/PowerShell) |
| `npm run lint` | Chạy `tsc --noEmit` — đây là bước kiểm tra kiểu, không phải chạy ESLint |

Kho mã này **không có script kiểm thử, không có framework kiểm thử và không có cấu hình ESLint/Prettier**.
Không được tuyên bố rằng đã chạy kiểm thử và không được tự ý thêm framework kiểm thử hoặc lint khi chưa được phê duyệt.

## Các đường dẫn được tạo tự động và bị hạn chế

- Tuyệt đối không chỉnh sửa thủ công `node_modules/` hoặc `dist/`.
- Tuyệt đối không chỉnh sửa `package-lock.json`, trừ khi thay đổi đó là kết quả của một thay đổi dependency có chủ đích và đã được phê duyệt.
- Tuyệt đối không commit secret hoặc API key thật; `.gitignore` đã loại trừ `.env*` ngoại trừ `.env.example`.

## Trước khi thay đổi mã nguồn

Hãy đọc tệp bạn sắp thay đổi cùng với mọi vị trí gọi hoặc sử dụng bất kỳ thứ gì mà bạn tác động đến. Props và các kiểu dùng chung được truyền từ `App.tsx` xuống dưới — việc thay đổi một prop hoặc một kiểu trong `src/types.ts` đồng nghĩa với việc phải đọc và cập nhật tất cả nơi sử dụng chúng. Giữ phạm vi thay đổi đúng với yêu cầu: không refactor, đổi tên hoặc định dạng lại những phần không liên quan.

## Các quy ước TypeScript đang được áp dụng

- `tsconfig.json`: module ESNext, cơ chế phân giải `bundler`, `noEmit`, `jsx: react-jsx`, `isolatedModules`.
  Không có `strict: true` — không được dựa vào hành vi chỉ có khi bật chế độ strict mà chưa kiểm tra.
- Bí danh đường dẫn `@/*` ánh xạ tới thư mục gốc của kho mã và cũng được cấu hình trong `vite.config.ts`.
- Các kiểu được dùng chung giữa nhiều component nằm trong `src/types.ts`. Các kiểu chỉ được sử dụng bởi đúng một component
  — ví dụ `ChainWord`, `Player`, `RoomSettings`, `WordChainGameProps` — được khai báo trong tệp của component đó.
- Props được định kiểu bằng một `interface <Component>Props` cục bộ và được destructure trong phần khai báo hàm.

## Các quy ước React đang được áp dụng

- Sử dụng function component theo dạng `export default function Name(props)`; mỗi tệp chứa một component.
- Chỉ sử dụng hook: `useState`, `useEffect`, `useRef`. Không có thư viện quản lý trạng thái, không có router, không có context và không có tầng dữ liệu.
- Các hàm khởi tạo trì hoãn `useState(() => ...)` đọc dữ liệu từ `localStorage`; mỗi giá trị được lưu lâu dài có một
  `useEffect` riêng để ghi dữ liệu trở lại. Các khóa gồm: `userNickname`, `userLevel`, `userXp`, `coins`, `gems`,
  `trophies`, `soundEnabled`.
- Điều hướng được thực hiện bằng render có điều kiện dựa trên `currentTab` / `isPlayingWordChain` trong `App.tsx`, không sử dụng router.
- Các timer/interval được tạo trong effect phải được hủy trong hàm cleanup của effect — phải duy trì quy tắc này.

## Các quy ước về component và quản lý trạng thái

- Toàn bộ trạng thái dùng chung thuộc quyền quản lý của `App.tsx` và được truyền xuống thông qua props; ngoài ra, các component con hoạt động độc lập và chỉ giữ trạng thái giao diện cục bộ như modal, menu thả xuống và trường biểu mẫu.
- Callback trong props được đặt tên theo dạng `on*`, còn hàm xử lý trong component sở hữu được đặt tên theo dạng `handle*`, ví dụ `onPlayGame`/`handlePlayGame`.
- Dữ liệu khởi tạo (`INITIAL_GAMES`, `INITIAL_ROOMS`, `INITIAL_LEADERBOARD`, `INITIAL_QUESTS`) là dữ liệu tĩnh và chỉ tồn tại trong bộ nhớ; các đối thủ nhiều người chơi trong `WordChainGame` được mô phỏng bằng timer, không sử dụng kết nối mạng thật.
  Không được mô tả ứng dụng này là có hệ thống nhiều người chơi thật hoặc có cơ sở dữ liệu.

## Quy tắc về âm thanh

- Toàn bộ âm thanh được tổng hợp trong `src/utils/audio.ts` bằng Web Audio API (`playSuccessSound`,
  `playErrorSound`, `playClickSound`, `playCountdownSound`). Không có tệp âm thanh nào được tải.
- Mọi vị trí gọi các hàm âm thanh đều phải được bảo vệ bằng `if (soundEnabled)`; `soundEnabled` được truyền xuống từ `App.tsx`.
- Phải giữ nguyên `AudioContext` dùng chung được khởi tạo trì hoãn, thao tác tiếp tục chạy khi `state === "suspended"` và cơ chế dự phòng `try/catch` + `console.warn` khi autoplay bị chặn.

## Ranh giới máy chủ và API

`server.ts` chạy Express trên cổng 3000 và cung cấp:

- `GET /api/health` → `{ status, geminiConfigured }`
- `POST /api/gemini/play` → kiểm tra tính hợp lệ của từ do người chơi nhập và trả về từ nối tiếp của AI; kết quả bắt buộc tuân theo JSON schema
- `GET /api/gemini/suggest` → gợi ý một từ bắt đầu, với phương án dự phòng được viết cố định khi xảy ra lỗi

Gemini client chỉ được khởi tạo khi `GEMINI_API_KEY` được thiết lập; `POST /api/gemini/play` trả về mã lỗi 500
khi biến này không được thiết lập, còn `/api/gemini/suggest` sẽ dùng một từ tĩnh làm phương án dự phòng. **Mã nguồn hiện tại trong `src/` không gọi bất kỳ endpoint nào trong số này** — các chuỗi nối từ được viết cố định trong `src/components/WordChainGame.tsx`.
Không được ghi tài liệu hoặc giả định rằng tồn tại một luồng gọi từ client → server khi luồng đó thực tế không tồn tại.
Trong môi trường phát triển, Vite chạy dưới dạng middleware; trong môi trường production (`NODE_ENV=production`), Express phục vụ `dist/`
và sử dụng `dist/index.html` làm phương án fallback cho SPA.

## Môi trường và secret

Chỉ các tên được khai báo trong `.env.example` mới là nguồn tham chiếu có thẩm quyền: `GEMINI_API_KEY` và `APP_URL`. Cả hai đều được đọc ở phía máy chủ thông qua `dotenv`; không có cách sử dụng `import.meta.env` nào trong `src/`. Tuyệt đối không in, sao chép hoặc commit giá trị secret. Phải hỏi trước khi thêm, đổi tên hoặc xóa một biến môi trường.

## Chính sách dependency

Không được thêm, xóa hoặc nâng cấp dependency khi chưa có sự phê duyệt rõ ràng. Ưu tiên sử dụng những gì đã được cài đặt.

## Xác thực

Trước khi báo cáo rằng một thay đổi đã hoàn tất, hãy thực sự chạy:

```bash
npm run lint     # tsc --noEmit
npm run build    # chỉ khi thay đổi ảnh hưởng đến quá trình build hoặc bundle máy chủ
```

Báo cáo chính xác các lệnh đã chạy và kết quả thực tế của chúng. Nếu một lệnh thất bại hoặc chưa được chạy, phải nói rõ.
Không có lệnh kiểm thử nào để chạy.

## Tiêu chí hoàn thành

Thay đổi phải nằm trong phạm vi yêu cầu; tất cả nơi sử dụng các prop/type đã thay đổi phải được cập nhật; các quy ước nêu trên phải được tuân thủ — bao gồm utility class Tailwind viết trực tiếp inline và chuỗi giao diện bằng tiếng Việt; `npm run lint` phải chạy thành công; không để lộ secret và không chỉnh sửa `dist/`, `node_modules/` hoặc `package-lock.json` trừ khi việc đó là có chủ đích.

## Yêu cầu đối với báo cáo hoàn thành

Nêu rõ: các tệp đã thay đổi, nội dung đã thay đổi và lý do thay đổi, chính xác các lệnh đã chạy cùng kết quả của chúng, mọi nội dung không thể xác minh và mọi giả định đã phải đưa ra. Không được tuyên bố thành công nếu chưa thực sự xác minh.