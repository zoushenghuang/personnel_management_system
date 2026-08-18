# 部署文档

## 本地开发环境部署

### 环境要求
- Node.js >= 20.15.0
- Java 17
- MySQL 8.0+
- Maven 3.x

### 快速启动

1. **初始化数据库**
```bash
mysql -u root -p -e "CREATE DATABASE hr_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p hr_management < backend/init_hr_data.sql
```

2. **配置数据库连接**
编辑 `backend/src/main/resources/application.properties`：
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hr_management
spring.datasource.username=root
spring.datasource.password=your_password
```

3. **启动后端**
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

4. **启动前端**
```bash
npm install
npm run dev
```

5. **访问系统**
- 前端：http://localhost:5173
- 后端：http://localhost:8080
- Swagger：http://localhost:8080/swagger-ui.html
- 默认账号：admin / admin123

---

## Docker 部署

### 使用 Docker Compose 一键部署

1. **确保已安装 Docker 和 Docker Compose**

2. **启动所有服务**
```bash
docker-compose up -d
```

3. **查看服务状态**
```bash
docker-compose ps
```

4. **查看日志**
```bash
docker-compose logs -f
```

5. **停止服务**
```bash
docker-compose down
```

### 服务说明

- **MySQL**：端口 3306
  - 数据库：chartboard
  - 用户：chartboard / chartboard123
  - Root密码：root123456

- **后端**：端口 8080
  - 自动连接 MySQL
  - 自动初始化数据库

- **前端**：端口 80
  - Nginx 反向代理
  - 自动连接后端

---

## 生产环境部署建议

### 安全配置

1. **修改默认密码**
   - 数据库密码
   - 管理员账号密码

2. **配置 HTTPS**
   - 使用 Let's Encrypt 免费证书
   - 配置 Nginx SSL

3. **配置防火墙**
```bash
# 只开放必要端口
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 性能优化

1. **数据库优化**
   - 配置连接池
   - 添加索引
   - 定期备份

2. **应用优化**
   - 启用 Redis 缓存
   - 配置 JVM 参数
   - 前端资源压缩

### 监控和日志

1. **应用日志**
```bash
# 查看后端日志
docker-compose logs -f backend

# 查看前端日志
docker-compose logs -f frontend
```

2. **数据库备份**
```bash
# 备份数据库
docker exec chartboard-mysql mysqldump -u root -proot123456 chartboard > backup.sql

# 恢复数据库
docker exec -i chartboard-mysql mysql -u root -proot123456 chartboard < backup.sql
```

---

## 常见问题

### 1. 数据库连接失败
- 检查 MySQL 是否启动
- 检查数据库配置是否正确
- 检查防火墙设置

### 2. 前端无法访问后端
- 检查后端是否启动
- 检查端口是否被占用
- 检查 Vite 代理配置

### 3. Docker 容器启动失败
- 检查端口是否被占用
- 查看容器日志排查问题
- 确保 Docker 有足够的资源

---

## 技术支持

如有问题，请查看项目文档或提交 Issue。
