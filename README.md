# Playwright Starter

Bộ mẫu kiểm thử web bằng TypeScript. Test mẫu chạy trên HTML tại chỗ, không cần máy chủ hay tài khoản.

## Cài đặt và chạy thử

Dùng Node.js 24 LTS. Sau khi clone, mở PowerShell tại thư mục chứa `package.json`:

```powershell
npm ci
npm run setup
npm test
```

| Lệnh | Tác dụng |
| --- | --- |
| `npm test` | Chạy toàn bộ test trên Chromium |
| `npm run test:smoke` | Chạy test có nhãn `@smoke` |
| `npm run test:ui` | Chọn và chạy test trong giao diện Playwright |
| `npm run test:debug` | Kiểm tra từng bước với Playwright Inspector |
| `npm run report` | Mở báo cáo HTML gần nhất |

## Chuyển sang ứng dụng của bạn

Tạo `.env` một lần bằng `Copy-Item .env.example .env`, sau đó sửa `BASE_URL`
thành địa chỉ ứng dụng kiểm thử. Biến môi trường có sẵn được ưu tiên hơn `.env`.

Thay `tests/example.spec.ts` bằng test của bạn. Ví dụ, nếu trang chủ có nút đăng nhập:

```ts
import { expect, test } from '@playwright/test';

test('@smoke Trang chủ có nút đăng nhập', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Đăng nhập' })).toBeVisible();
});
```

Đặt các test mới trong `tests/` với đuôi `.spec.ts`. Chạy riêng một file bằng
`npx playwright test tests/example.spec.ts --project=chromium`.

## Dùng lại phiên đăng nhập (tùy chọn)

Chạy `npm run login`, đăng nhập thủ công rồi đóng cửa sổ Chromium để lưu phiên.
Trong file test cần xác thực, thêm dòng sau ngay dưới phần `import`:

```ts
test.use({ storageState: 'playwright/.auth/user.json' });
```

Chạy lại `npm run login` khi phiên hết hạn. Không chia sẻ `.env` hoặc `playwright/.auth/`.

## Xử lý lỗi thường gặp

Chạy các lệnh dưới đây trong PowerShell tại thư mục chứa `package.json`.
Thay `tests/example.spec.ts` bằng đường dẫn đến file của bạn.

### 1. Tìm bước bị lỗi và chạy lại

1. Chạy `npm run report`, chọn test thất bại và đọc **Errors**. Xem dòng
   `file:line`, kết quả mong đợi, kết quả thực tế và thao tác cuối trong **Call log**.
2. Chạy lại bằng một trong các lệnh dưới đây. Với `:3`, thay `3` bằng số dòng
   khai báo `test(...)` trong file.

```powershell
# Chạy lại các test thất bại ở lần chạy gần nhất
npx playwright test --project=chromium --last-failed

# Chạy một test theo vị trí
npx playwright test tests/example.spec.ts:3 --project=chromium

# Mở Inspector để chạy từng bước và kiểm tra locator
npx playwright test tests/example.spec.ts:3 --project=chromium --debug
```

Trong Inspector, chọn **Step over** để đi từng bước. Dùng **Pick Locator**
để chọn phần tử trên trang và kiểm tra locator có khớp đúng mục tiêu không.

### 2. Xem trace và ảnh khi test thất bại

Cấu hình mặc định chỉ ghi trace ở lần thử lại đầu tiên (`on-first-retry`).
Máy cá nhân mặc định không tự thử lại. Để ghi trace ngay từ lần chạy đầu:

```powershell
npx playwright test tests/example.spec.ts --project=chromium --trace on
npm run report
```

Trong báo cáo, mở test rồi chọn **Traces**. Chọn thao tác lỗi, so sánh trạng thái
trang trước và sau thao tác. Xem **Network** để tìm request thất bại và
**Console** để kiểm tra lỗi JavaScript. Nếu có sẵn file trace, mở trực tiếp bằng:

```powershell
npx playwright show-trace "đường-dẫn-tới/trace.zip"
```

Mặc định dự án chưa lưu ảnh riêng khi lỗi. Để bật, thêm dòng sau vào khối `use`
trong `playwright.config.ts` rồi chạy lại test:

```ts
screenshot: 'only-on-failure',
```

Mở ảnh trong báo cáo hoặc tìm trong `test-results/`. Kiểm tra xem trang có bị
chuyển về màn hình đăng nhập, hiện hộp thoại hoặc thiếu dữ liệu không. Sao lưu
ảnh và trace cần giữ trước lần chạy tiếp theo vì Playwright dọn kết quả cũ.
Kiểm tra thông tin nhạy cảm trước khi chia sẻ.

### 3. `npm ci` thất bại

- **Không nhận diện `node` hoặc `npm`:** cài Node.js 24 LTS, mở lại PowerShell,
  kiểm tra bằng `node -v` và `npm -v`, rồi chạy lại `npm ci`.
- **`ENOENT` khi đọc `package.json`:** chạy `Get-Location` và `Get-ChildItem`
  để kiểm tra thư mục hiện tại. Chuyển đến thư mục gốc dự án bằng `cd`.
- **`package.json` và `package-lock.json` không đồng bộ:** lấy đúng cặp file
  cùng phiên bản. Nếu bạn chủ động đổi dependencies, chạy `npm install` để cập
  nhật lockfile, kiểm tra thay đổi rồi chạy lại `npm ci`.
- **`ETIMEDOUT` hoặc `ECONNRESET`:** chạy `npm ping` và `npm config get registry`.
  Kiểm tra mạng, VPN hoặc proxy nếu không kết nối được đến registry của dự án.

### 4. `Executable doesn't exist` — thiếu trình duyệt

Lỗi thường gặp sau khi clone hoặc nâng cấp Playwright. Chạy `npm run setup`
để cài Chromium. Nếu lỗi nhắc đến Firefox hoặc WebKit, chạy `npx playwright install`.
Sau đó chạy lại lệnh đã báo lỗi.

### 5. `No tests found` — không tìm thấy test

```powershell
npx playwright test --project=chromium --list
npx playwright test --project=chromium --grep '@smoke' --list
```

Nếu danh sách đầu trống, kiểm tra file nằm trong `tests/`, có đuôi `.spec.ts`
và khai báo `test(...)`. Nếu chỉ danh sách thứ hai trống, kiểm tra nhãn `@smoke`.
Nếu chạy theo đường dẫn, dùng dấu `/` như `tests/example.spec.ts` và bỏ bộ lọc
`-g` để kiểm tra lại.

### 6. `Invalid URL` hoặc `ERR_CONNECTION_REFUSED`

Nếu `page.goto('/')` báo `Invalid URL`, kiểm tra `BASE_URL` có đủ `http://`
hoặc `https://`. Nếu chưa có `.env`, tạo từ `.env.example`. Kiểm tra giá trị
thực tế mà Node.js đọc:

```powershell
node --env-file=.env -p "process.env.BASE_URL"
```

Nếu giá trị khác trong `.env`, chạy `Remove-Item Env:BASE_URL -ErrorAction SilentlyContinue`
để bỏ biến của phiên PowerShell hiện tại. Mở lại UI sau khi đổi cấu hình.
Với `ERR_CONNECTION_REFUSED`, thử mở URL trong trình duyệt, kiểm tra cổng
và khởi động máy chủ ứng dụng nếu đang chạy ở máy cá nhân.

### 7. Bị chuyển về trang đăng nhập hoặc thiếu `user.json`

Kiểm tra `BASE_URL` và chạy `npm run login` trên đúng môi trường. Đăng nhập
xong, đóng cửa sổ Chromium rồi kiểm tra:

```powershell
Test-Path playwright/.auth/user.json
```

Nếu kết quả là `True` nhưng vẫn bị chuyển hướng, kiểm tra `test.use({ storageState: ... })`
trong file test và tên miền trên trình duyệt. Ứng dụng lưu đăng nhập trong
`sessionStorage` cần xử lý riêng vì `storageState` không lưu dữ liệu này.
Nếu API trả `403`, kiểm tra quyền của tài khoản với chức năng đang thử.

### 8. `Timeout exceeded` hoặc không tìm thấy phần tử

Đọc **Call log** để biết Playwright đang chờ điều gì. Chạy `npm run test:ui`,
chọn test và xem **Actions** tại bước lỗi:

- **Không có phần tử khớp:** kiểm tra URL, dữ liệu đầu vào, tên hiển thị và
  vai trò của phần tử. Nếu phần tử nằm trong iframe, dùng `frameLocator()`.
- **Phần tử bị che hoặc bị vô hiệu hóa:** kiểm tra hộp thoại, lớp phủ và các
  trường bắt buộc. Hoàn thành bước còn thiếu trước khi bấm.
- **Dữ liệu tải chậm:** kiểm tra request trong **Network**. Nếu thao tác thực sự
  cần thêm thời gian, đặt thời gian chờ riêng cho điều kiện cần kiểm tra, ví dụ:

```ts
await expect(page.getByRole('heading', { name: 'Kết quả' }))
  .toBeVisible({ timeout: 10_000 });
```

### 9. `strict mode violation` — nhiều phần tử cùng khớp

Đọc danh sách phần tử trong thông báo lỗi. Dùng `exact: true` nếu tên gần
giống nhau. Nếu có nhiều nút cùng tên, giới hạn phạm vi vào đúng vùng, ví dụ:

```ts
const dialog = page.getByRole('dialog', { name: 'Cài đặt' });
await dialog.getByRole('button', { name: 'Lưu', exact: true }).click();
```

Chạy lại test bằng Inspector để xác nhận chỉ một nút được chọn.

## GitHub Actions

[Workflow](.github/workflows/playwright.yml) chạy trên Chromium, Firefox và WebKit
khi push hoặc tạo pull request vào `main` hoặc `master`. Đặt biến `BASE_URL`
trong **Settings → Secrets and variables → Actions → Variables** khi dùng ứng dụng thật.
Test cần xác thực phải tạo phiên riêng trên CI. Báo cáo nằm trong **Artifacts → playwright-report**.

Để chạy cả ba trình duyệt trên máy cá nhân, dùng `npx playwright install`
rồi `npx playwright test`.
