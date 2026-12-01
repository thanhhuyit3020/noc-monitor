# Cài NOC Monitor bằng Docker

Tài liệu này dành cho người mới. Bạn chỉ cần cài Docker, tải source và chạy Docker Compose.

Docker sẽ chạy NOC Server. Các máy Windows/Linux cần giám sát vẫn cài Agent riêng sau đó.

## Bước 1: Cài Docker

### Windows

1. Tải và cài Docker Desktop: https://www.docker.com/products/docker-desktop/
2. Mở Docker Desktop.
3. Chờ đến khi Docker báo Engine running.

### Ubuntu/Linux

Cài Docker Engine và Docker Compose theo hướng dẫn chính thức:

https://docs.docker.com/engine/install/ubuntu/

Sau khi cài xong, kiểm tra:

~~~bash
docker --version
docker-compose version
~~~

Nếu Ubuntu báo `permission denied` khi chạy Docker, dùng `sudo`:

~~~bash
sudo docker-compose version
sudo docker ps
~~~

Muốn dùng Docker không cần `sudo`, chạy một lần:

~~~bash
sudo usermod -aG docker $USER
~~~

Sau đó đăng xuất Ubuntu và đăng nhập lại. Nếu chưa đăng nhập lại, tiếp tục thêm `sudo` trước các lệnh `docker-compose`.

## Bước 2: Tải source từ GitHub

Cài Git nếu máy chưa có, sau đó mở PowerShell trên Windows hoặc Terminal trên Ubuntu/Linux:

~~~bash
git clone https://github.com/thanhhuyit3020/noc-monitor.git
cd noc-monitor
~~~

Bạn đang đứng đúng thư mục nếu thấy các thư mục DockerSetup, noc và agent.

## Bước 3: Khởi động NOC Monitor

### Windows PowerShell

~~~powershell
Copy-Item DockerSetup\.env.example DockerSetup\.env
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

### Ubuntu/Linux

~~~bash
cp DockerSetup/.env.example DockerSetup/.env
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

Lần đầu Docker sẽ tải image Python và cài các package. Có thể mất vài phút.

## Bước 4: Mở giao diện

Trên chính máy chạy Docker, mở trình duyệt:

http://127.0.0.1:6969/login

Nếu mở từ máy khác trong LAN, thay 127.0.0.1 bằng IP của máy chạy Docker:

~~~text
http://IP-MAY-CHAY-DOCKER:6969/login
~~~

## Bước 5: Tạo tài khoản đăng nhập

Chạy một lần trong thư mục noc-monitor:

~~~bash
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env exec noc-monitor python -m noc.auth_cli bootstrap
~~~

Nhập username và password khi chương trình hỏi. Đây là tài khoản đăng nhập dashboard.

## Bước 6: Cho phép máy khác truy cập

Nếu chỉ dùng trên máy chạy Docker, bỏ qua bước này.

Nếu Agent hoặc người quản trị ở máy khác:

1. Cho phép TCP 6969 trên firewall của máy chạy Docker.
2. Chỉ cho phép mạng nội bộ tin cậy.
3. Dùng địa chỉ sau làm Push URL cho Agent:

~~~text
http://IP-MAY-CHAY-DOCKER:6969/api/agent/push
~~~

Không dùng 127.0.0.1 trong Push URL khi Agent nằm trên máy khác.

## Bước 7: Cài Agent cho máy cần giám sát

Trên dashboard:

1. Chọn Add host hoặc Configuration.
2. Chọn Remote agent.
3. Chọn chế độ Push.
4. Lưu host và sao chép Agent token.

Sau đó cài Agent:

- Windows: dùng WindowSetup/Agent/install_windows.ps1.
- Ubuntu/Linux: dùng LinuxSetup/Agent/install_linux.sh.
- Hoặc tải ZIP Agent từ https://github.com/thanhhuyit3020/noc-monitor/releases.

Nhập Push URL và Agent token khi bộ cài hỏi.

## Kiểm tra nhanh

Xem trạng thái container:

~~~bash
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env ps
~~~

Nếu trạng thái là Up hoặc running, mở dashboard để đăng nhập.

Kiểm tra NOC Server:

~~~bash
curl http://127.0.0.1:6969/api/health
~~~

Trên PowerShell, dùng:

~~~powershell
Invoke-WebRequest http://127.0.0.1:6969/api/health
~~~

Xem log khi có lỗi:

~~~bash
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env logs --tail 100
~~~

## Dừng và chạy lại

Dừng NOC Monitor:

~~~bash
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env down
~~~

Chạy lại:

~~~bash
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d
~~~

Database được lưu trong thư mục data của source. Không xóa thư mục này nếu muốn giữ lịch sử giám sát.

## Cập nhật phiên bản

Trước khi cập nhật, nên sao lưu thư mục data.

~~~bash
git pull --ff-only origin main
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

Sau đó mở lại:

http://127.0.0.1:6969/login

Nếu gặp lỗi, xem log bằng lệnh:

~~~bash
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env logs --tail 100
~~~

