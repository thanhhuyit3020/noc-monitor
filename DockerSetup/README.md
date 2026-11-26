# Docker installation

Docker runs the NOC Server. Install the Agent separately on each Windows/Linux host that you want to monitor.

## Requirements

- Docker Engine 24+ and Docker Compose v2.
- Git.
- TCP port 6969 available on the Docker host.

## Install from GitHub

Clone the repository first:

~~~bash
git clone https://github.com/thanhhuyit3020/noc-monitor.git
cd noc-monitor
~~~

On Windows, run these commands in PowerShell. On Ubuntu/Linux, run them in a terminal. Verify the source:

~~~bash
git status
docker --version
docker compose version
~~~

Create the Docker environment file.

Ubuntu/Linux:

~~~bash
cp DockerSetup/.env.example DockerSetup/.env
~~~

PowerShell:

~~~powershell
Copy-Item DockerSetup\.env.example DockerSetup\.env
~~~

Edit DockerSetup/.env if you need another host port. The default is 6969.

## Start NOC Monitor

Run from the repository root:

~~~bash
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

Check the container and health endpoint:

~~~bash
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env ps
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env logs -f noc-monitor
curl http://127.0.0.1:6969/api/health
~~~

Open the dashboard at http://DOCKER-HOST-IP:6969/login.

Create the first Global Admin account once:

~~~bash
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env exec noc-monitor python -m noc.auth_cli bootstrap
~~~

The command asks for the dashboard username and password. SQLite is stored in data/noc.db on the host through the mounted volume.

## LAN access and Agent

Docker publishes port 6969 on all host interfaces. Allow TCP 6969 only from the trusted LAN in the host firewall. Use the Docker host IP in the Agent Push URL:

~~~text
http://DOCKER-HOST-IP:6969/api/agent/push
~~~

Then install the Agent using WindowSetup/Agent/install_windows.ps1 or LinuxSetup/Agent/install_linux.sh, or use the standalone Agent ZIP from GitHub Releases.

## Update

Back up data/noc.db, pull the new source, rebuild the image and recreate the container:

~~~bash
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env down
git fetch --tags origin
git pull --ff-only origin main
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env up -d --build
~~~

The data/ volume is outside the container and is preserved. Run the health check after update:

~~~bash
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env ps
curl http://127.0.0.1:6969/api/health
~~~

## Stop

Stop the service while keeping the database:

~~~bash
docker compose -f DockerSetup/docker-compose.yml --env-file DockerSetup/.env down
~~~

Do not delete the repository data/ directory unless you intend to remove the SQLite database and monitoring history.

