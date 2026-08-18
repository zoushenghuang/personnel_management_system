# 系统登录账号信息

## 测试账号

### 管理员账号
- **用户名**: `admin`
- **密码**: `admin123`
- **角色**: 系统管理员（ADMIN）
- **关联员工**: 张三（EMP001）
- **权限**: 可访问所有功能模块

### 普通员工账号 1
- **用户名**: `user`
- **密码**: `user123`
- **角色**: 普通员工（EMPLOYEE）
- **关联员工**: 王五（EMP003，人事专员）
- **权限**: 只能访问个人中心（我的信息、我的考勤、我的薪资、我的培训）

### 普通员工账号 2
- **用户名**: `zoushenghuang`
- **密码**: `user123`
- **角色**: 普通员工（EMPLOYEE）
- **关联员工**: 钱七（EMP005，前端工程师）
- **权限**: 只能访问个人中心（我的信息、我的考勤、我的薪资、我的培训）

## 密码加密说明

系统使用 BCrypt 算法对密码进行加密存储，安全性高。

- `admin123` 加密后：`$2a$10$xZilb2QY7aImPU5CuRvfUeuuzLTSnVsEjONY9EMGjdoIXEXCKkHFC`
- `user123` 加密后：`$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE.Z0TxBWR.Qqbdlq`

**注意**: user 和 zoushenghuang 两个账号使用相同的密码 `user123`

## 密码加密机制

1. **登录验证**: 使用BCrypt比对明文密码和数据库中的加密密码
2. **新增用户**: 自动加密密码后存入数据库
3. **修改密码**: 自动加密新密码后更新数据库
4. **编辑用户**: 如果不修改密码，保持原加密密码不变

## 数据库初始化

系统首次启动时会自动执行 `backend/init_hr_data.sql` 脚本，创建以下数据：

1. 用户和角色数据（3个用户：admin、user、zoushenghuang）
2. 部门和岗位数据
3. 示例员工数据（8名员工）
4. 示例考勤记录
5. 示例薪资记录
6. 示例培训项目

## 重新初始化数据库

如果需要重新初始化数据库，可以执行以下命令：

```bash
# 进入 MySQL
mysql -u root -p

# 选择数据库
use hr_management;

# 执行初始化脚本
source /path/to/backend/init_hr_data.sql;
```

或者使用命令行直接执行：

```bash
mysql -u root -p hr_management < backend/init_hr_data.sql
```

## Token有效期

- **当前设置**: 10秒（测试用）
- **生产环境建议**: 5-30分钟
- **配置位置**: `backend/src/main/java/com/example/chartboardbackend/util/JwtUtil.java`

## 注意事项

1. 首次登录后建议修改默认密码
2. 生产环境请务必修改默认账号密码
3. 定期备份数据库数据
4. 不要在生产环境使用测试账号
5. BCrypt每次加密同一密码会生成不同的哈希值（包含随机盐值）
6. 密码验证使用BCrypt的matches方法，会自动处理盐值
