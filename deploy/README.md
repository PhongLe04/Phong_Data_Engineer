# Triển khai website CV

Website là một thư mục tĩnh `cv-website/` (HTML + CSS + một chút JS, không cần build):

```
cv-website/
  index.html        -> https://yourdomain.com/
  CV/index.html     -> https://yourdomain.com/CV/
  CV/cv.css
  CV/cv.js
  CV/avatar.jpg     -> (tuỳ chọn) ảnh đại diện, không có cũng không sao
```

Mọi đường dẫn đều là tương đối, nên cùng một thư mục chạy được trên VPS, Docker, GitHub Pages hoặc mở trực tiếp từ ổ đĩa.
Trong các file cấu hình, `yourdomain.com` là tên miền giả – hãy thay bằng tên miền thật.

## 0. Xem thử trên máy

```bash
cd cv-website
python -m http.server 8000
# mở http://localhost:8000/  và  http://localhost:8000/CV/
```

Nút **Download PDF** mở hộp thoại in của trình duyệt: chọn "Save as PDF", khổ A4, tắt "Headers and footers". Tên file mặc định là `LeDinhPhong_Junior_Data_Engineer_CV.pdf`. Bản in là 1 cột, chữ đen, thân thiện với ATS.

---

## (a) VPS + nginx + tên miền + HTTPS

1. **Trỏ DNS**: tại nhà cung cấp tên miền, tạo bản ghi `A` cho `yourdomain.com` và `www` trỏ về IP của VPS. Đợi DNS cập nhật (`nslookup yourdomain.com`).
2. **Cài nginx** (Ubuntu/Debian):
   ```bash
   sudo apt update && sudo apt install -y nginx
   ```
3. **Chép website lên VPS** (chạy trên máy của bạn, tại thư mục gốc repo):
   ```bash
   scp -r cv-website user@IP_VPS:/tmp/
   ssh user@IP_VPS "sudo rm -rf /var/www/cv-website && sudo mv /tmp/cv-website /var/www/cv-website"
   ```
4. **Cấu hình nginx**:
   ```bash
   sudo mkdir -p /etc/nginx/snippets
   sudo cp deploy/nginx/cv-security-headers.conf /etc/nginx/snippets/
   sudo cp deploy/nginx/cv.conf /etc/nginx/sites-available/cv.conf
   sudo sed -i 's/yourdomain.com/TEN-MIEN-THAT.com/g' /etc/nginx/sites-available/cv.conf
   sudo ln -s /etc/nginx/sites-available/cv.conf /etc/nginx/sites-enabled/cv.conf
   sudo rm -f /etc/nginx/sites-enabled/default   # cv.conf đã là default_server
   sudo nginx -t && sudo systemctl reload nginx
   ```
5. **HTTPS miễn phí với Let's Encrypt**:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   sudo certbot renew --dry-run   # kiểm tra tự gia hạn
   ```
   certbot tự thêm khối `listen 443 ssl` và chuyển hướng HTTP → HTTPS. Khi HTTPS đã chạy ổn, có thể bỏ dấu `#` ở dòng `Strict-Transport-Security` trong `cv-security-headers.conf` rồi `sudo systemctl reload nginx`.
6. Mở firewall nếu có: `sudo ufw allow 'Nginx Full'`.
7. Kiểm tra: `https://yourdomain.com/CV` sẽ tự chuyển sang `https://yourdomain.com/CV/`.

Cập nhật nội dung sau này: chỉ cần chép lại thư mục `cv-website/` (bước 3). HTML không bị cache nên thay đổi hiện ngay.

---

## (b) Docker

Yêu cầu: Docker + Docker Compose. Chạy tại **thư mục gốc repo**:

```bash
docker compose -f deploy/docker-compose.yml up -d --build
# mở http://localhost/  và  http://localhost/CV/
```

- Image dựa trên `nginx:alpine`, dùng chính `deploy/nginx/cv.conf`, phục vụ ở cổng 80.
- `deploy/Dockerfile.dockerignore` giới hạn build context chỉ gồm `cv-website/` và `deploy/nginx/` (không gửi `source/`, `reviews/`).
- Sau khi sửa nội dung: chạy lại lệnh trên (có `--build`).
- Dừng: `docker compose -f deploy/docker-compose.yml down`.
- HTTPS khi chạy Docker trên VPS: đặt một reverse proxy có HTTPS phía trước (ví dụ nginx trên host + certbot, Caddy hoặc Traefik) rồi đổi cổng trong compose thành `"8080:80"` và proxy về `http://127.0.0.1:8080`.

---

## (c) GitHub Pages (+ tên miền riêng)

Workflow `.github/workflows/deploy-pages.yml` tự triển khai `cv-website/` mỗi khi push lên nhánh `main` (khi có thay đổi trong `cv-website/`), hoặc chạy tay trong tab **Actions**.

1. Push repo lên GitHub: `PhongLe04/Phong_Data_Engineer`.
2. Vào **Settings → Pages → Build and deployment → Source**: chọn **GitHub Actions**.
3. Push lên `main` (hoặc Actions → "Deploy CV website to GitHub Pages" → Run workflow).
4. Website ở: `https://phongle04.github.io/Phong_Data_Engineer/` và CV ở `https://phongle04.github.io/Phong_Data_Engineer/CV/`.

> Lưu ý: GitHub Pages miễn phí yêu cầu repo **public** (repo private cần gói trả phí). Repo này còn có `source/` (CV cũ, work log) và `reviews/` – hãy cân nhắc trước khi để public, hoặc tách `cv-website/` sang một repo riêng.

**Gắn tên miền riêng (custom domain):**
1. Tạo file `cv-website/CNAME` chứa đúng một dòng: `yourdomain.com` (đổi thành tên miền thật), commit và push.
2. Tại nhà cung cấp DNS:
   - Tên miền gốc `yourdomain.com`: 4 bản ghi `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - `www`: bản ghi `CNAME` → `phongle04.github.io`.
3. **Settings → Pages → Custom domain**: nhập `yourdomain.com`, đợi kiểm tra DNS xong rồi bật **Enforce HTTPS**.
4. CV sẽ ở `https://yourdomain.com/CV/`.

---

## (d) Tải thư mục lên một hosting có sẵn

Nếu bạn đã có hosting (cPanel, DirectAdmin, Plesk, hosting của nhà cung cấp tên miền…) và muốn CV xuất hiện ở `yourdomain.com/CV`:

1. Mở **File Manager** hoặc dùng FTP/SFTP (FileZilla) vào thư mục gốc web, thường là `public_html/` (hoặc `www/`, `htdocs/`).
2. Tải **thư mục `CV/`** (bên trong `cv-website/`) lên, sao cho có `public_html/CV/index.html`, `public_html/CV/cv.css`, `public_html/CV/cv.js`.
   - Muốn dùng luôn trang chủ: tải thêm `cv-website/index.html` vào `public_html/` (sẽ thay trang chủ cũ – sao lưu trước).
   - Nếu không tải trang chủ, nút "Home" trên trang CV sẽ dẫn về trang chủ hiện có của bạn.
3. Giữ đúng chữ hoa **`CV`** – trên Linux, `/cv` và `/CV` là khác nhau. Hosting Apache thường tự chuyển `/CV` → `/CV/`.
4. Mở `https://yourdomain.com/CV/` để kiểm tra.

---

## Trước khi công khai – điền các chỗ còn trống

Các placeholder được tô vàng trên trang web (trong bản in chúng là chữ đen thường): tìm `[` trong `cv-website/CV/index.html` và `cv-website/index.html`.

- `[COMPANY NAME]`, `[OFFICIAL JOB TITLE]` (đúng chức danh trên hợp đồng), `[START DATE]` (định dạng MM/YYYY)
- `[DURATION, e.g. ~1 year]` trong Summary
- `[GITHUB URL]` (Contact, Summary, trang chủ) – thay bằng thẻ `<a href="https://github.com/...">`
- `[CGV GITHUB URL]` trong mục Projects
- `[GRADUATION MM/YYYY]`, `[CERTIFICATION NAME – Issuer, MM/YYYY]`
- `yourdomain.com` trong `deploy/nginx/cv.conf` (và `cv-website/CNAME` nếu dùng GitHub Pages)
