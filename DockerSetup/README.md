# Cài NOC Monitor bằng Docker

Docker chạy NOC Server. Các máy Windows/Linux cần giám sát sẽ cài Agent riêng.

## 1. Cài Docker trên Ubuntu

Cài Docker và các công cụ cần thiết:

~~~bash
sudo apt update
sudo apt install -y docker.io docker-compose git
sudo systemctl enable --now docker
~~~

Kiểm tra:

~~~bash
docker --version
docker-compose version
~~~

Nếu báo permission denied:

~~~bash
sudo docker-compose version
sudo docker ps
~~~

Muốn chạy Docker không cần sudo:

~~~bash
sudo usermod -aG docker $USER
~~~

Sau đó đăng xuất Ubuntu và đăng nhập lại. Nếu chưa đăng nhập lại, tiếp tục dùng sudo docker-compose.

## 2. Cài Docker trên Windows

1. Tải Docker Desktop:
   https://www.docker.com/products/docker-desktop/

2. Cài đặt.
3. Mở Docker Desktop.
4. Chờ trạng thái Engine running.

## 3. Tải source

~~~bash
git clone https://github.com/thanhhuyit3020/noc-monitor.git
cd noc-monitor
~~~

## 4. Tạo file cấu hình

Windows PowerShell:

~~~powershell
Copy-Item DockerSetup\.env.example DockerSetup\.env
~~~

Ubuntu/Linux:

~~~bash
cp DockerSetup/.env.example DockerSetup/.env
~~~

## 5. Khởi động NOC Monitor

Windows:

~~~powershell
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

Ubuntu khi chưa cấp quyền Docker:

~~~bash
sudo docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

Ubuntu sau khi đã cấp quyền Docker:

~~~bash
docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

## 6. Mở giao diện

Trên máy chạy Docker:

~~~text
http://127.0.0.1:6969/login
~~~

Từ máy khác trong LAN:

~~~text
http://IP-MAY-CHAY-DOCKER:6969/login
~~~

## 7. Tạo tài khoản quản trị

Chạy một lần:

Ubuntu/Linux:

~~~bash
sudo docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env exec noc-monitor python -m noc.auth_cli bootstrap
~~~

Windows: bỏ sudo.

Nhập username và password Global Admin.

## 8. Cấu hình Agent

Trong dashboard:

1. Chọn Add host hoặc Configuration.
2. Chọn Remote agent.
3. Chọn Push.
4. Lưu host.
5. Sao chép Agent token.

Push URL:

~~~text
http://IP-MAY-CHAY-DOCKER:6969/api/agent/push
~~~

Không dùng 127.0.0.1 nếu Agent nằm trên máy khác.

## 9. Cài Agent

Windows:

~~~powershell
powershell.exe -ExecutionPolicy Bypass -File .\install_windows.ps1
~~~

Ubuntu/Linux:

~~~bash
sudo bash ./install_linux.sh \
  --push-url http://IP-MAY-CHAY-DOCKER:6969/api/agent/push \
  --token YOUR_AGENT_TOKEN \
  --interval 15
~~~

## 10. Kiểm tra

Xem container:

~~~bash
sudo docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env ps
~~~

Kiểm tra API:

~~~bash
curl http://127.0.0.1:6969/api/health
~~~

Trên PowerShell:

~~~powershell
Invoke-WebRequest http://127.0.0.1:6969/api/health
~~~

Xem log:

~~~bash
sudo docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env logs --tail 100
~~~

## 11. Dừng và chạy lại

Dừng:

~~~bash
sudo docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env down
~~~

Chạy lại:

~~~bash
sudo docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d
~~~

Database nằm tại:

~~~text
data/noc.db
~~~

Không xóa thư mục data.

## 12. Cập nhật

Sao lưu database:

Ubuntu/Linux:

~~~bash
cp data/noc.db data/noc.db.backup
~~~

Windows PowerShell:

~~~powershell
Copy-Item data\noc.db data\noc.db.backup
~~~

Cập nhật source:

~~~bash
git pull --ff-only origin main
~~~

Build lại:

~~~bash
sudo docker-compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

Trên Windows bỏ sudo.

Mở lại:

~~~text
http://127.0.0.1:6969/login
~~~

