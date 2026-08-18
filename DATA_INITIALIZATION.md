# 数据初始化说明

## 概述

本文档说明如何初始化和重置企业人事管理系统的数据库。

## 初始化内容

执行 `backend/init_hr_data.sql` 脚本将创建以下数据：

### 1. 用户和角色

**角色：**
- 系统管理员（ADMIN）
- 人事专员（HR）
- 普通员工（EMPLOYEE）

**用户账号：**

| 用户名 | 密码 | 角色 | 关联员工 | 权限说明 |
|--------|------|------|----------|----------|
| admin | admin123 | ADMIN | 张三（EMP001） | 可访问所有功能模块 |
| user | user123 | EMPLOYEE | 王五（EMP003） | 只能访问个人中心 |
| zoushenghuang | user123 | EMPLOYEE | 钱七（EMP005） | 只能访问个人中心 |

### 2. 组织架构

**部门（8个）：**
- 总经办
- 人力资源部
- 技术部
  - 前端开发组
  - 后端开发组
  - 测试组
- 市场部
- 财务部

**岗位（9个）：**
- 总经理、人事经理、人事专员
- 技术总监、前端工程师、后端工程师、测试工程师
- 市场经理、财务经理

### 3. 员工信息

**8名示例员工：**

| 工号 | 姓名 | 性别 | 部门 | 岗位 | 入职日期 |
|------|------|------|------|------|----------|
| EMP001 | 张三 | 男 | 总经办 | 总经理 | 2020-01-01 |
| EMP002 | 李四 | 男 | 人力资源部 | 人事经理 | 2020-03-15 |
| EMP003 | 王五 | 女 | 人力资源部 | 人事专员 | 2021-06-01 |
| EMP004 | 赵六 | 男 | 技术部 | 技术总监 | 2019-09-01 |
| EMP005 | 钱七 | 男 | 前端开发组 | 前端工程师 | 2021-01-15 |
| EMP006 | 孙八 | 女 | 后端开发组 | 后端工程师 | 2021-03-20 |
| EMP007 | 周九 | 男 | 测试组 | 测试工程师 | 2022-05-10 |
| EMP008 | 吴十 | 女 | 市场部 | 市场经理 | 2020-07-01 |

### 4. 考勤记录

包含最近一周的示例考勤数据，包括正常、迟到、早退等不同状态。

### 5. 薪资记录

包含上个月的薪资发放记录（已发放状态）。

### 6. 培训项目

包含3个培训项目：
- 新员工入职培训
- Java高级编程培训
- 团队协作与沟通技巧

## 初始化步骤

### 方法一：使用脚本（推荐）

```bash
cd backend
./reset_database.sh
```

脚本会提示确认后自动执行初始化。

### 方法二：手动执行

```bash
# 进入 MySQL
mysql -u root -p

# 选择数据库
use hr_management;

# 执行初始化脚本
source /path/to/backend/init_hr_data.sql;
```

### 方法三：命令行直接执行

```bash
mysql -u root -p hr_management < backend/init_hr_data.sql
```

## 验证初始化

执行以下 SQL 验证数据是否正确初始化：

```sql
-- 查看用户和员工关联
SELECT u.username, e.emp_no, e.name, r.role_code 
FROM sys_user u 
LEFT JOIN hr_employee e ON u.employee_id = e.id 
LEFT JOIN sys_user_role ur ON u.id = ur.user_id 
LEFT JOIN sys_role r ON ur.role_id = r.id;

-- 查看部门数量
SELECT COUNT(*) as dept_count FROM hr_department;

-- 查看员工数量
SELECT COUNT(*) as emp_count FROM hr_employee;

-- 查看岗位数量
SELECT COUNT(*) as pos_count FROM hr_position;
```

预期结果：
- 3个用户（admin、user、zoushenghuang）
- 8个部门
- 8名员工
- 9个岗位

## 测试登录

### 管理员登录

1. 访问 http://localhost:5173
2. 输入用户名：`admin`，密码：`admin123`
3. 登录后可以看到所有功能菜单：
   - 人事管理（员工、部门、岗位、考勤、薪资、培训）
   - 系统管理（用户管理）

### 普通员工登录

有两个普通员工测试账号可用：

**账号1：**
1. 访问 http://localhost:5173
2. 输入用户名：`user`，密码：`user123`
3. 登录后只能看到个人中心菜单（关联员工：王五，人事专员）

**账号2：**
1. 访问 http://localhost:5173
2. 输入用户名：`zoushenghuang`，密码：`user123`
3. 登录后只能看到个人中心菜单（关联员工：钱七，前端工程师）

## 常见问题

### Q1: 执行脚本时提示"未找到员工信息"

**原因：** 用户表中的 employee_id 字段未正确关联到员工表。

**解决：** 重新执行初始化脚本，确保以下 SQL 被执行：

```sql
UPDATE sys_user SET employee_id = 1 WHERE username = 'admin';
INSERT INTO sys_user (username, password, employee_id, status) VALUES
('user', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE.Z0TxBWR.Qqbdlq', 3, 1),
('zoushenghuang', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE.Z0TxBWR.Qqbdlq', 5, 1);
```

### Q2: 数据库连接失败

**检查项：**
1. MySQL 服务是否启动
2. 数据库 `hr_management` 是否已创建
3. 用户名和密码是否正确
4. `application.properties` 中的配置是否正确

### Q3: 密码无法登录

**原因：** 密码未使用 BCrypt 加密。

**解决：** 确保使用初始化脚本中的加密密码：
- admin123: `$2a$10$xZilb2QY7aImPU5CuRvfUeuuzLTSnVsEjONY9EMGjdoIXEXCKkHFC`
- user123: `$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE.Z0TxBWR.Qqbdlq`

## 重置数据库

如果需要清空所有数据并重新初始化：

```bash
cd backend
./reset_database.sh
```

**警告：** 此操作会删除所有现有数据，请谨慎操作！

## 生产环境注意事项

1. **修改默认密码**：生产环境必须修改默认账号密码
2. **删除测试数据**：删除示例员工和测试数据
3. **备份数据**：定期备份数据库
4. **权限控制**：严格控制数据库访问权限
5. **密码策略**：实施强密码策略

## 相关文档

- [PASSWORD_INFO.md](PASSWORD_INFO.md) - 密码和账号信息
- [QUICK_START.md](QUICK_START.md) - 快速启动指南
- [README.md](README.md) - 项目完整文档

---

**最后更新：** 2026-03-27
