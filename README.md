# Gà Con Chăm Chỉ — Ôn luyện Khoa học lớp 4

Ứng dụng ôn luyện môn Khoa học lớp 4 theo Thông tư 27 với 3 cấp độ chinh phục, cổng Quản lý Giáo viên (mở khóa bài học, tải file Word tự động chuyển đổi thành gói câu hỏi, theo dõi tiến độ, xuất CSV và xuất file khen thưởng PNG/HTML/PDF).

## Chạy ở máy cá nhân (Local)

1. Cài đặt thư viện:
   ```bash
   npm install
   ```
2. (Tùy chọn) Tạo file `.env.local` từ `.env.example` nếu muốn đặt sẵn `SESSION_SECRET`, `TEACHER_PASSCODE`, hoặc `GEMINI_API_KEY`.
3. Chạy ứng dụng:
   ```bash
   npm run dev
   ```
   Mở trình duyệt tại `http://localhost:3000`.

## Đưa lên GitHub và liên kết Vercel

### Bước 1: Đẩy mã nguồn lên GitHub
```bash
git init
git add .
git commit -m "Initial commit: Ga Con Cham Chi"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/<ten-repo>.git
git push -u origin main
```

### Bước 2: Deploy trên Vercel
1. Vào [Vercel Dashboard](https://vercel.com/new), chọn **Import Git Repository** và chọn repo vừa đẩy lên GitHub.
2. Vercel tự động nhận cấu hình từ `vercel.json` (`Build Command: npm run build`, `Output Directory: dist`, API serverless tại `api/index.ts`).
3. Thêm **Environment Variables** trong Project Settings của Vercel:
   - `SESSION_SECRET`: chuỗi ngẫu nhiên tối thiểu 16 ký tự (rất nên đặt để không bị đăng xuất khi serverless cold start).
   - `TEACHER_PASSCODE`: mật khẩu giáo viên cố định (khuyến nghị đặt trên Vercel).
   - `GEMINI_API_KEY` *(tùy chọn)*: khóa API Google AI Studio nếu muốn AI hỗ trợ chuyển file Word cấu trúc tự do.
4. **Lưu dữ liệu bền vững trên Vercel (Khuyến nghị):**
   - Trong Vercel Dashboard của dự án -> tab **Storage** -> **Connect Database / Browse Marketplace** -> chọn **Upstash for Redis** (miễn phí).
   - Khi kết nối xong, Vercel tự động thêm `KV_REST_API_URL` & `KV_REST_API_TOKEN` (hoặc `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`), giúp lưu lâu dài điểm làm bài của học sinh, câu hỏi tải từ Word và trạng thái mở khóa bài học.
   - *(Nếu chưa gắn Redis, ứng dụng vẫn chạy được ngay bằng bộ nhớ `/tmp` tạm thời của Vercel và tự reset khi function nghỉ.)*
