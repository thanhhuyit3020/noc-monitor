# Cài NOC Monitor Agent

NOC Agent được cài trên máy Windows/Linux cần giám sát. Agent gửi CPU, RAM, disk, network và hệ điều hành về NOC Server bằng kết nối Push.

Agent chỉ kết nối đi ra NOC Server, không mở cổng inbound.

## 1. Chuẩn bị NOC Server

### Địa chỉ Push URL

Nếu NOC Server có IP LAN là 192.168.1.10:

~~~text
http://192.168.1.10:6969/api/agent/push
~~~

Không dùng 127.0.0.1 khi Agent nằm trên máy khác.

### Tạo host và lấy Agent token

1. Mở dashboard NOC Monitor.
2. Chọn Add host hoặc Configuration.
3. Chọn Remote agent.
4. Chọn Push.
5. Nhập tên máy cần giám sát.
6. Lưu host.
7. Sao chép Agent token.

Mỗi host nên dùng một token riêng.

### Kiểm tra kết nối

Windows PowerShell:

~~~powershell
Test-NetConnection 192.168.1.10 -Port 6969
~~~

Ubuntu/Linux:

~~~bash
curl http://192.168.1.10:6969/api/health
~~~

## 2. Cài Agent trên Windows

### Yêu cầu

- Windows 10/11 hoặc Windows Server 64-bit.
- Python 3.10 trở lên, cài cho all users.
- PowerShell bằng quyền Administrator.
- Kết nối outbound tới NOC Server TCP 6969.

### Từ source đầy đủ

~~~powershell
git clone https://github.com/thanhhuyit3020/noc-monitor.git
cd noc-monitor
powershell.exe -ExecutionPolicy Bypass -File .\WindowSetup\Agent\install_windows.ps1
~~~

Installer hỏi Push URL và Agent token. Nhập:

~~~text
Push URL: http://192.168.1.10:6969/api/agent/push
Token: token đã sao chép từ dashboard
~~~

Installer sẽ:

1. Tạo C:\ProgramData\NOC-Agent.
2. Tạo virtual environment.
3. Cài package.
4. Gửi một snapshot kiểm tra.
5. Tạo Scheduled Task NOC Monitor Agent.
6. Tự chạy Agent khi Windows khởi động.

### Từ ZIP Agent

1. Tải noc-monitor-agent-1.0.3.zip tại GitHub Releases.
2. Giải nén vào C:\NOC-Agent.
3. Mở PowerShell Administrator.
4. Chạy:

~~~powershell
cd C:\NOC-Agent
powershell.exe -ExecutionPolicy Bypass -File .\install_windows.ps1
~~~

### Kiểm tra

~~~powershell
Get-ScheduledTask -TaskName "NOC Monitor Agent"
Start-ScheduledTask -TaskName "NOC Monitor Agent"
Test-NetConnection 192.168.1.10 -Port 6969
~~~

Sau một hoặc vài chu kỳ poll, host sẽ chuyển sang UP.

### Gỡ Agent

~~~powershell
Unregister-ScheduledTask -TaskName "NOC Monitor Agent" -Confirm:$false
Remove-Item -LiteralPath "C:\ProgramData\NOC-Agent" -Recurse -Force
~~~

## 3. Cài Agent trên Ubuntu/Linux

### Yêu cầu

- Ubuntu 22.04+ hoặc Debian có apt-get.
- Python 3.10 trở lên.
- systemd và quyền sudo.
- Kết nối outbound tới NOC Server TCP 6969.

### Từ source đầy đủ

~~~bash
git clone https://github.com/thanhhuyit3020/noc-monitor.git
cd noc-monitor
sudo bash ./LinuxSetup/Agent/install_linux.sh
~~~

Installer hỏi Push URL và token của host trên dashboard.

### Từ ZIP Agent

1. Tải noc-monitor-agent-1.0.3.zip tại GitHub Releases.
2. Giải nén.
3. Đi vào thư mục đã giải nén.
4. Chạy:

~~~bash
sudo bash ./install_linux.sh \
  --push-url http://192.168.1.10:6969/api/agent/push \
  --token YOUR_AGENT_TOKEN \
  --interval 15
~~~

Trong đó:

- --push-url là địa chỉ API của NOC Server.
- --token là token của host.
- --interval 15 là gửi dữ liệu mỗi 15 giây.
- Interval tối thiểu là 5 giây.

Installer sẽ:

1. Tạo user hệ thống nocagent.
2. Cài Agent vào /opt/noc-agent.
3. Lưu cấu hình tại /etc/noc-agent.env.
4. Gửi một snapshot kiểm tra.
5. Bật systemd service noc-agent.

### Kiểm tra

~~~bash
sudo systemctl status noc-agent --no-pager
sudo systemctl is-enabled noc-agent
sudo journalctl -u noc-agent -n 100 --no-pager
~~~

Theo dõi log:

~~~bash
sudo journalctl -u noc-agent -f
~~~

Sau một hoặc vài chu kỳ poll, host sẽ chuyển sang UP.

### Gỡ Agent

~~~bash
sudo systemctl disable --now noc-agent
sudo rm -f /etc/systemd/system/noc-agent.service /etc/noc-agent.env
sudo rm -rf /opt/noc-agent
sudo userdel nocagent 2>/dev/null || true
sudo systemctl daemon-reload
~~~

## 4. Cập nhật Agent

### Windows

1. Tải ZIP Agent mới.
2. Giải nén vào thư mục mới.
3. Mở PowerShell Administrator.
4. Chạy lại install_windows.ps1.
5. Nhập lại Push URL và token hiện tại.

~~~powershell
Get-ScheduledTask -TaskName "NOC Monitor Agent"
~~~

### Ubuntu/Linux

~~~bash
sudo bash ./install_linux.sh \
  --push-url http://192.168.1.10:6969/api/agent/push \
  --token YOUR_AGENT_TOKEN \
  --interval 15
~~~

~~~bash
sudo systemctl status noc-agent --no-pager
sudo journalctl -u noc-agent -n 100 --no-pager
~~~

Giữ nguyên token khi cập nhật host cũ.

## 5. Xử lý lỗi

### Host vẫn DOWN

1. NOC Server đang chạy.
2. Push URL dùng IP NOC Server.
3. TCP 6969 không bị firewall chặn.
4. Token đúng với host.
5. NOC Server đã bật LAN access.
6. Agent service/task đang chạy.

### Windows test push thất bại

~~~powershell
Test-NetConnection 192.168.1.10 -Port 6969
Get-ScheduledTask -TaskName "NOC Monitor Agent"
~~~

### Linux Agent không chạy

~~~bash
sudo systemctl status noc-agent --no-pager
sudo journalctl -u noc-agent -n 100 --no-pager
sudo systemctl restart noc-agent
~~~

Push URL phải kết thúc bằng:

~~~text
/api/agent/push
~~~

## 6. Bảo mật

- Dùng token riêng cho từng host.
- Không đưa token vào GitHub.
- Không mở cổng inbound trên máy Agent.
- Dùng HTTPS khi đi qua mạng không tin cậy.
