# ANHTRAI SHIP — Bản nháp nội dung nộp CH Play & App Store

- **Tên ứng dụng**: ANHTRAI SHIP — Lái xe hộ 24/7
- **App ID / Bundle ID**: `vn.anhtraiship.app`
- **Website / API production**: `https://anhtraiship.ai.studio`
- **Liên hệ**: Lái xe hộ `0763 277 400` (`https://zalo.me/0763277400`) · Điều phối `0942 624 637` (`https://zalo.me/0942624637`) · TikTok `@anhtraishiprachgia`
- **Khu vực phục vụ**: Rạch Giá, An Giang / Kiên Giang & Miền Tây

---

## 1. Data Safety (Google Play Console)
- **Thu thập dữ liệu**: Có (chỉ khi người dùng chủ động gửi phiếu đặt tài xế).
  - **Thông tin cá nhân**: Họ tên khách hàng (*Chức năng ứng dụng*).
  - **Số điện thoại**: Số liên hệ đặt tài xế (*Chức năng ứng dụng*).
  - **Vị trí (địa chỉ nhập tay)**: Điểm đón và điểm đến do khách tự gõ (*Chức năng ứng dụng*; ứng dụng **không** đọc GPS thiết bị tự động).
  - **Nội dung khác**: Ghi chú chuyến đi (giờ đón, loại hộp số…).
- **Chia sẻ cho bên thứ ba**: Không bán dữ liệu, không dùng cho quảng cáo/theo dõi. Dữ liệu đơn chỉ được chuyển tiếp tới hệ thống điều phối nội bộ qua HTTPS (`POST /api/orders/dispatch`) hoặc do chính người dùng mở Zalo để gửi.
- **Bảo mật dữ liệu**: Mã hóa khi truyền (HTTPS/TLS). Lịch sử đơn lưu cục bộ trong `localStorage` trên thiết bị; người dùng có nút **Xóa lịch sử** ngay trong ứng dụng.

## 2. App Privacy (App Store Connect)
- **Data Used to Track You**: **Không (No)** — không có SDK quảng cáo hoặc theo dõi liên ứng dụng.
- **Data Not Linked to You / Linked to You (App Functionality only)**:
  - **Contact Info → Name**: Dùng để tổng đài xác nhận người đặt tài xế.
  - **Contact Info → Phone Number**: Dùng để tài xế liên hệ khi đón xe.
  - **Location → Coarse/Precise Location**: **Không thu thập GPS**. Chỉ dùng văn bản địa chỉ đón/đến do người dùng tự nhập trong **Other User Content** / **Physical Address**.
- **Encryption**: `ITSAppUsesNonExemptEncryption = false` (chỉ sử dụng HTTPS chuẩn hệ điều hành).

## 3. Mô tả quyền Camera / Micro / Vị trí
- **Trạng thái bản phát hành hiện tại (`vn.anhtraiship.app` v1.0.0)**:
  - `AndroidManifest.xml` chỉ xin quyền `INTERNET` (cùng `<queries>` cho `tel`, `https`, `zalo`).
  - `Info.plist` không khai báo quyền Camera/Micro/GPS vì màn hình khách hàng hiện tại **không** kích hoạt GPS nền, camera hay micro.
  - Tuân thủ nguyên tắc tối thiểu quyền (tránh bị CH Play/App Store từ chối vì quyền không sử dụng).
- **Câu mô tả dự phòng (chỉ thêm vào `Info.plist` / `AndroidManifest.xml` nếu sau này bật module `GuidedVisionPanel` hoặc `VoiceLiveControl`)**:
  - **Camera (`NSCameraUsageDescription`)**: *"ANHTRAI SHIP sử dụng camera để bạn chụp ảnh trực tiếp khi cần gửi yêu cầu phân loại/hỗ trợ chuyến đi."*
  - **Thư viện ảnh (`NSPhotoLibraryUsageDescription`)**: *"ANHTRAI SHIP cần quyền chọn ảnh từ thư viện khi bạn tải ảnh minh họa kèm yêu cầu."*
  - **Micro (`NSMicrophoneUsageDescription`)**: *"ANHTRAI SHIP sử dụng micro khi bạn chủ động bấm đọc ghi chú điểm đón/điểm đến bằng giọng nói."*
  - **Vị trí (`NSLocationWhenInUseUsageDescription`)**: *"ANHTRAI SHIP sử dụng vị trí hiện tại để tự điền nhanh điểm đón xe gần nhất khi bạn bấm chọn."*

## 4. Lệnh build & ký cục bộ
### Android Release AAB (JDK 21 + Android Studio / SDK)
```bash
# 1) Tạo keystore tải lên (chỉ làm 1 lần, cất giữ an toàn ngoài Git)
keytool -genkey -v -keystore anhtraiship-upload.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias anhtraiship-upload

# 2) Sao chép cấu hình ký (file android/keystore.properties đã được gitignore)
cp android/keystore.properties.example android/keystore.properties
# Điền storeFile, storePassword, keyAlias, keyPassword thật

# 3) Build web + đồng bộ Capacitor + xuất AAB
npm run build
npm run mobile:smoke
npx cap sync android
cd android && ./gradlew bundleRelease
# Kết quả: android/app/build/outputs/bundle/release/app-release.aab
```

### iOS TestFlight (macOS + Xcode 16+ + CocoaPods)
```bash
npm run build
npm run mobile:smoke
npx cap sync ios
npx cap open ios
# Trong Xcode:
# - Bundle Identifier: vn.anhtraiship.app
# - Signing & Capabilities -> chọn Team Apple Developer
# - Product -> Archive -> Distribute App -> App Store Connect (TestFlight)
```

## 5. Kiểm tra nhanh sau khi Publish `https://anhtraiship.ai.studio`
```bash
# 1) Health check phải trả HTTP 200 JSON (không phải HTML)
curl -i https://anhtraiship.ai.studio/api/health

# 2) CORS phải cho phép capacitor://localhost và https://localhost
curl -i -H "Origin: capacitor://localhost" https://anhtraiship.ai.studio/api/health
curl -i -H "Origin: https://localhost" https://anhtraiship.ai.studio/api/health

# 3) Origin lạ phải bị chặn HTTP 403
curl -i -H "Origin: https://evil.example.com" https://anhtraiship.ai.studio/api/health
```
