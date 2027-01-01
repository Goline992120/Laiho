# ANHTRAI SHIP — Release Readiness Checklist (Android AAB & iOS TestFlight)

- **App ID / Bundle ID**: `vn.anhtraiship.app`
- **Production API Origin**: `https://anhtraiship.ai.studio`
- **Stack**: React 19, Vite 8, TypeScript 7, Express 4, Firebase 13, Capacitor 7.6.11

## 1. Android Release AAB (Google Play Console)
1. Sao chép `android/keystore.properties.example` thành `android/keystore.properties` (đã được `.gitignore`) và điền đường dẫn keystore thật + mật khẩu (không commit vào Git).
   - Hoặc truyền biến môi trường CI: `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
2. Trên máy có **JDK 21 + Android Studio / Android SDK**:
   ```bash
   npm run build
   npx cap sync android
   cd android
   ./gradlew bundleRelease
   ```
   File AAB xuất tại `android/app/build/outputs/bundle/release/app-release.aab`.
3. Tăng `versionCode` và `versionName` trong `android/app/build.gradle` trước mỗi bản phát hành mới.

## 2. iOS TestFlight (App Store Connect)
1. Thực hiện trên máy **macOS có Xcode 16+ & CocoaPods**:
   ```bash
   npm run build
   npx cap sync ios
   npx cap open ios
   ```
2. Trong Xcode:
   - Xác nhận **Bundle Identifier**: `vn.anhtraiship.app`
   - Chọn **Team** thuộc Apple Developer Program
   - Tăng **Version** & **Build**
   - Chọn **Product → Archive → Distribute App → App Store Connect (TestFlight)**
3. `Info.plist` đã cấu hình sẵn `ITSAppUsesNonExemptEncryption = false` và `LSApplicationQueriesSchemes` (`zalo`, `tel`).

## 3. Biến môi trường Backend (AI Studio / Production Secrets)
- `GEMINI_API_KEY`: Bắt buộc cho `POST /api/vision/analyze` (chỉ đặt ở server).
- `REQUIRE_AUTH_FOR_VISION`: `"true"` (đã bật trên môi trường hiện tại).
- `REQUIRE_AUTH_FOR_DISPATCH`: `"false"` (để khách chưa đăng nhập gửi đơn đặt tài xế).
- `DISPATCH_WEBHOOK_URL`: URL `https://...` hợp lệ của Google Apps Script / Webhook tổng đài (hiện tại trên server đang không hợp lệ nên cần cấu hình URL HTTPS thật).
- `DISPATCH_WEBHOOK_SECRET`: Khóa bí mật tùy chọn gửi kèm header `X-Dispatch-Secret` khi server chuyển tiếp đơn sang webhook.
- `ALLOWED_ORIGINS`: `https://anhtraiship.ai.studio,capacitor://localhost,https://localhost`

## 4. Quyền hệ thống & Bản nháp nộp Store
- Xem đầy đủ nội dung Data Safety (CH Play), App Privacy (App Store) và câu mô tả quyền dự phòng tại `STORE_SUBMISSION_DRAFT.md`.
- `android/app/src/main/AndroidManifest.xml` chỉ giữ `INTERNET` và `<queries>` cho `tel`, `https`, `zalo` (không xin quyền Camera/Micro/GPS dư thừa khi các module đó chưa gắn vào `App.tsx`).
- Lưu ý: Sau khi chỉnh sửa mã nguồn trên AI Studio, cần bấm **Publish** để `https://anhtraiship.ai.studio/api/health` và CORS `capacitor://localhost` / `https://localhost` có hiệu lực trên môi trường production.

