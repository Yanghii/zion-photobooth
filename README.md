# Zion Photobooth

**Dùng ngay trên web:** https://yanghii.github.io/zion-photobooth/  
**Tải app máy tính:** mục [Releases](https://github.com/Yanghii/zion-photobooth/releases) (Windows `.exe`, Mac `.dmg`)  
Liên hệ Zalo: 0888 191 504

Chụp ảnh trực tiếp bằng webcam (đếm ngược, chụp cả bộ), xếp vào 56 concept chia theo 10 dịp (cưới, sinh nhật, kỷ niệm, tốt nghiệp, lễ Tết, bạn bè, gia đình, du lịch, sự kiện & doanh nghiệp, phong cách), 8 khổ ảnh, 13 bố cục, hơn 80 icon và 29 phông chữ tiếng Việt. Xuất ảnh tới 900 dpi.

## Cấu trúc
- `src/zion.html` — mã nguồn duy nhất của giao diện. Sửa ở đây.
- `scripts/build.py` — tạo `web/` (bản web cài được như app) và `app/` (bản desktop), kèm phông chữ chạy offline.
- `main.js` — cửa sổ app desktop (Electron), cấp quyền camera.

## Chạy và build
    npm install
    npm start            # mở app desktop
    npm run build:web    # tạo thư mục web/
    npm run dist:win     # trên Windows: bộ cài .exe + zip
    npm run dist:mac     # trên Mac: .dmg + zip (thêm -- -c.mac.identity=- để ký ad-hoc)
Hoặc đưa lên GitHub và chạy workflow **Build desktop apps** ở tab Actions để build cả Windows lẫn Mac.

## Đưa bản web lên mạng (miễn phí)
1. Vào app.netlify.com/drop, kéo thả thư mục `web/` (hoặc giải nén `ZionPhotobooth-web.zip` rồi kéo thư mục đó).
2. Nhận link https. Tạo tài khoản Netlify để link không bị xoá và để cập nhật sau.
3. Camera chỉ chạy qua link https.
4. Cài lên điện thoại: Android Chrome → ⋮ → "Thêm vào màn hình chính"; iPhone Safari → Chia sẻ → "Thêm vào MH chính".
5. Cập nhật: sửa `src/zion.html`, tăng `version` trong package.json, chạy `npm run build:web`, kéo thả lại `web/`.

## Mở bản Mac chưa ký
    xattr -cr "/Applications/Zion Photobooth.app"
    codesign --force --deep -s - "/Applications/Zion Photobooth.app"
Sau đó chuột phải → Mở, và cho phép camera.

## Bản Windows
Giải nén zip → chạy `ZionPhotobooth.exe`. Nếu SmartScreen cảnh báo: "Thông tin bổ sung" → "Vẫn chạy".

## Chụp bằng Canon 5D Mark III + in DNP trên Mac (app máy tính)
1. **Cài gphoto2 một lần:** mở Terminal, cài Homebrew (xem brew.sh) rồi chạy `brew install gphoto2`.
2. **Cài driver máy in DNP** cho macOS từ trang của DNP, thêm máy in trong Cài đặt hệ thống → Máy in & máy quét.
3. **Máy ảnh:** chất lượng ảnh JPEG L (có thể kèm RAW), tắt Tự động tắt nguồn, bật Chụp Live View. Cắm cáp USB vào Mac, bật máy. Đóng EOS Utility nếu đang mở.
4. **Trong app:** tab Xuất → Máy ảnh & máy in → Nguồn chụp: *Máy ảnh Canon qua cáp USB* → Kiểm tra máy ảnh. Chọn máy in DNP, số bản in, bật *Tự in ngay khi chụp đủ bộ* nếu muốn.
5. **Dải 2×6":** bật *Ghép 2 dải lên khổ 4×6"* và bật chế độ cắt 2 inch trong cài đặt máy in DNP.
6. **Dự phòng:** Nguồn chụp *Thư mục ảnh* — dùng EOS Utility/Lightroom tether lưu ảnh vào một thư mục, app tự xếp ảnh mới vào khung.
