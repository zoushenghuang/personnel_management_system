# 开发文档

本文档记录所有功能模块的开发详情和技术实现。

---

## 📑 目录

1. [考勤管理模块](#考勤管理模块)
2. [薪资管理模块](#薪资管理模块)
3. [培训管理模块](#培训管理模块)
4. [数据可视化模块](#数据可视化模块)
5. [数据导出模块](#数据导出模块)
6. [操作日志模块](#操作日志模块)
7. [权限控制](#权限控制)
8. [API 接口文档](#api-接口文档)

---

## 考勤管理模块

### 后端实现

#### 实体类（Attendance）
- 考勤日期、打卡时间（上班/下班）
- 打卡地点
- 工作时长、加班时长
- 考勤状态（正常、迟到、早退、旷工、请假、出差）
- 迟到/早退标记和时长

#### Repository
- 根据员工ID和日期查询
- 根据日期范围查询
- 统计出勤天数
- 统计加班小时数
- 统计迟到次数

#### Service
- 打卡功能（自动判断迟到/早退）
- 考勤记录CRUD
- 月度考勤统计
- 自动计算工作时长和加班时长

#### Controller（/api/attendances）
- `GET /` - 获取所有考勤记录
- `GET /{id}` - 获取指定考勤记录
- `GET /employee/{employeeId}` - 查询员工考勤
- `GET /date-range` - 按日期范围查询
- `POST /check-in` - 打卡
- `POST /` - 创建考勤记录
- `PUT /{id}` - 更新考勤记录
- `DELETE /{id}` - 删除考勤记录
- `GET /statistics/monthly` - 月度统计

### 前端实现

#### 管理员端（/attendances）
- 考勤记录列表（支持按日期范围筛选）
- 打卡功能
- 考勤记录增删改查
- 考勤统计卡片（出勤天数、迟到次数、早退次数、加班时长）

#### 员工端（/my-attendance）
- 实时打卡功能（显示当前时间）
- 个人考勤记录列表（支持按月份筛选）
- 月度考勤统计
- 考勤状态标记（正常、迟到、早退）

### 核心功能特性

#### 智能打卡
- 自动判断迟到（超过9:05）
- 自动判断早退（早于18:00）
- 自动计算工作时长
- 自动计算加班时长

#### 考勤统计
- 月度出勤天数统计
- 月度加班小时统计
- 月度迟到次数统计

### 数据库表结构

```sql
hr_attendance（考勤记录表）
- id: 主键
- employee_id: 员工ID
- attendance_date: 考勤日期
- check_in_time: 上班打卡时间
- check_out_time: 下班打卡时间
- check_in_location: 上班打卡地点
- check_out_location: 下班打卡地点
- work_hours: 工作时长
- overtime_hours: 加班时长
- status: 考勤状态
- is_late: 是否迟到
- is_early_leave: 是否早退
- late_minutes: 迟到分钟数
- early_leave_minutes: 早退分钟数
- remark: 备注
```

---

## 薪资管理模块

### 后端实现

#### 实体类（Salary）
- 薪资月份
- 基本工资、绩效工资、加班费
- 各类补贴（餐补、交通补贴等）
- 各类扣款（社保、公积金、个税、迟到扣款等）
- 应发工资、实发工资
- 考勤天数、加班小时数
- 薪资状态（草稿、已确认、已发放）

#### Repository
- 根据员工ID和月份查询
- 根据月份查询
- 根据状态查询
- 统计月度薪资总额
- 统计月度人均薪资

#### Service
- 自动生成月度薪资（基于考勤数据）
- 薪资记录CRUD
- 薪资确认
- 薪资发放
- 月度薪资统计
- 自动计算应发/实发工资

#### Controller（/api/salaries）
- `GET /` - 获取所有薪资记录
- `GET /{id}` - 获取指定薪资记录
- `GET /employee/{employeeId}` - 查询员工薪资
- `GET /month/{salaryMonth}` - 按月份查询
- `GET /month/{salaryMonth}/status/{status}` - 按月份和状态查询
- `POST /generate` - 自动生成月度薪资
- `POST /` - 创建薪资记录
- `PUT /{id}` - 更新薪资记录
- `PUT /{id}/confirm` - 确认薪资
- `PUT /{id}/pay` - 发放薪资
- `DELETE /{id}` - 删除薪资记录
- `GET /statistics/monthly` - 月度统计

### 前端实现

#### 管理员端（/salaries）
- 薪资记录列表（支持按月份筛选）
- 自动生成月度薪资
- 薪资确认和发放流程
- 薪资详情查看
- 薪资统计卡片（薪资总额、人均薪资、发放状态）

#### 员工端（/my-salary）
- 个人薪资记录列表（支持按月份筛选）
- 薪资详情查看（完整的收入和扣款明细）
- 薪资状态显示（草稿、已确认、已发放）

### 核心功能特性

#### 自动核算
- 基于考勤数据自动生成薪资
- 自动计算加班费
- 自动计算迟到扣款
- 自动计算个税（简化版）

#### 薪资流程
- 草稿 → 已确认 → 已发放
- 已发放的薪资不可修改/删除
- 只有已确认的薪资才能发放

#### 薪资统计
- 月度薪资总额
- 月度人均薪资
- 支持按月份、状态筛选

### 数据库表结构

```sql
hr_salary（薪资记录表）
- id: 主键
- employee_id: 员工ID
- salary_month: 薪资月份
- base_salary: 基本工资
- performance_salary: 绩效工资
- overtime_pay: 加班费
- meal_allowance: 餐补
- transport_allowance: 交通补贴
- other_allowance: 其他补贴
- social_security: 社保
- housing_fund: 公积金
- personal_tax: 个税
- late_deduction: 迟到扣款
- absence_deduction: 缺勤扣款
- other_deduction: 其他扣款
- gross_salary: 应发工资
- net_salary: 实发工资
- attendance_days: 出勤天数
- overtime_hours: 加班小时数
- status: 薪资状态
- payment_date: 发放日期
- remark: 备注
```

---

## 培训管理模块

### 后端实现

#### 实体类
- **Training（培训项目）**：培训标题、内容、讲师、地点、时间、状态
- **EmployeeTraining（员工培训记录）**：员工ID、培训ID、状态、成绩、结果、反馈

#### Repository
- TrainingRepository：培训项目数据访问
- EmployeeTrainingRepository：员工培训记录数据访问
  - `findByEmployeeId()` - 查询员工的培训记录
  - `findByTrainingId()` - 查询培训的参与员工
  - `findByEmployeeIdAndTrainingId()` - 查询特定员工的特定培训记录

#### Service
- 培训项目CRUD
- 培训状态管理（计划中、进行中、已完成、已取消）
- **员工培训分配**：管理员批量为培训分配参与员工
- **个人培训查询**：从JWT Token获取当前用户，查询其培训记录
- 培训完成记录（成绩、反馈）

#### Controller（/api/trainings）
- `GET /` - 获取所有培训项目
- `GET /{id}` - 获取培训详情
- `POST /` - 创建培训项目
- `PUT /{id}` - 更新培训项目
- `DELETE /{id}` - 删除培训项目
- `PATCH /{id}/status` - 更新培训状态
- `GET /{trainingId}/employees` - 查看培训的参与员工列表
- `GET /employee/{employeeId}` - 查看员工的培训记录
- `POST /{trainingId}/register` - 为员工报名培训
- `POST /{trainingId}/complete` - 员工完成培训并提交反馈
- **`GET /my`** - 获取当前用户的培训记录（从JWT Token获取用户）
- **`POST /{trainingId}/assign-employees`** - 管理员批量为培训分配员工

### 前端实现

#### 管理员端（/training）
- 培训项目列表（表格展示）
- 培训项目增删改查
- 培训状态管理
- **分配员工功能**：
  - 点击"分配员工"按钮打开对话框
  - 使用 Transfer 穿梭框组件选择员工
  - 左侧显示未分配员工，右侧显示已分配员工
  - 支持搜索员工（按姓名、工号）
  - 批量分配/取消分配
  - 自动加载已分配的员工列表

#### 员工端（/my-training）
- **个人培训记录列表**：
  - 显示管理员分配给该员工的所有培训
  - 培训名称、报名时间、状态、成绩、结果
  - 状态标签：已报名、已参加、缺席、已完成
- **培训详情查看**：
  - 培训名称、报名状态、报名时间
  - 成绩、结果（通过/未通过）
  - 反馈信息
- 空状态提示（暂无培训记录）

### 技术实现

#### 后端技术
- JWT Token解析获取当前用户
- 通过 User.employeeId 关联员工信息
- 批量插入员工培训记录
- 自动去重（已分配的员工不重复分配）

#### 前端技术
- Transfer 穿梭框组件（Ant Design）
- 支持搜索和筛选
- 异步加载已分配员工列表
- 状态标签展示（Tag组件）

---

## 数据可视化模块

### 后端实现

#### DashboardController（/api/dashboard）
- `GET /overview` - 获取总体概览数据
- `GET /employee-stats` - 获取员工统计数据
- `GET /attendance-trend` - 获取考勤趋势数据（支持自定义天数）
- `GET /salary-stats` - 获取薪资统计数据（支持自定义月数）
- `GET /department-distribution` - 获取部门人员分布

#### DashboardService
提供以下统计功能：
- 员工总数、在职员工数
- 部门总数
- 本月考勤统计、今日出勤人数
- 本月薪资总额
- 培训项目数量
- 员工状态分布（在职/离职/试用期）
- 员工性别分布
- 考勤趋势分析（出勤人数、迟到人数）
- 薪资趋势分析（薪资总额、人均薪资）
- 部门人员分布

### 前端实现

#### Dashboard 页面（/dashboard）

**统计卡片**（6个）：
- 员工总数
- 在职员工
- 部门数量
- 今日出勤
- 本月薪资总额
- 培训项目

**数据图表**（4个）：
1. **员工状态分布饼图** - 展示在职、离职、试用期员工分布
2. **部门人员分布柱状图** - 展示各部门人员数量
3. **近7天考勤趋势折线图** - 展示每日出勤人数和迟到人数
4. **近6个月薪资统计图** - 展示每月薪资总额和人均薪资

### 技术实现

#### 前端技术
- **图表库**: ECharts (echarts-for-react)
- **UI组件**: Ant Design (Card, Row, Col, Statistic, Spin)
- **图标**: @ant-design/icons
- **样式**: Less

#### 后端技术
- **统计查询**: Spring Data JPA
- **数据聚合**: Java Stream API
- **日期处理**: LocalDate
- **数学计算**: BigDecimal

### UI/UX 设计

#### 布局
- 顶部：6个统计卡片（2行3列）
- 下方：4个图表（2行2列）
- 响应式设计，移动端自动调整为单列

#### 交互
- 卡片悬停效果（阴影加深、轻微上移）
- 图表交互提示
- 加载状态显示

---

## 数据导出模块

### 功能概述

提供 Excel 格式的数据导出功能，支持员工信息、考勤报表、薪资报表的导出，替代传统的 Excel 手工管理方式。

### 后端实现

#### ExportService
提供三个核心导出方法：
- `exportEmployees()` - 导出所有员工信息
- `exportAttendance(startDate, endDate)` - 导出指定日期范围的考勤报表
- `exportSalary(salaryMonth)` - 导出指定月份的薪资报表

#### ExcelExportUtil
Excel 导出工具类，提供：
- 创建工作簿和样式
- 表头和数据行创建
- 自动列宽调整
- 数据类型自动转换

#### ExportController（/api/export）
- `GET /employees` - 导出员工信息Excel
- `GET /attendance?startDate=xxx&endDate=xxx` - 导出考勤报表Excel
- `GET /salary?salaryMonth=xxx` - 导出薪资报表Excel

### 前端实现

#### 导出服务（src/services/export.ts）
- `exportEmployees()` - 调用员工导出接口
- `exportAttendance(startDate, endDate)` - 调用考勤导出接口
- `exportSalary(salaryMonth)` - 调用薪资导出接口

#### 页面集成
- **员工管理页面** - 添加"导出Excel"按钮，导出所有员工信息
- **考勤管理页面** - 添加"导出Excel"按钮，导出当前筛选日期范围的考勤记录
- **薪资管理页面** - 添加"导出Excel"按钮，导出当前月份的薪资记录

### 导出内容

#### 员工信息导出
包含字段：工号、姓名、性别、出生日期、手机号、邮箱、部门、岗位、入职日期、状态、学历、专业、地址

#### 考勤报表导出
包含字段：员工工号、员工姓名、考勤日期、上班打卡、下班打卡、工作时长、加班时长、考勤状态、是否迟到、是否早退、备注

#### 薪资报表导出
包含字段：员工工号、员工姓名、薪资月份、基本工资、绩效工资、加班费、餐补、交通补贴、社保、公积金、个税、应发工资、实发工资、状态

### 技术实现

#### 后端技术
- **Apache POI 5.2.5** - Excel 文件生成
- **XSSF格式** - 生成 .xlsx 格式文件
- **样式设置** - 表头加粗、边框、对齐等
- **自动列宽** - 根据内容自动调整列宽

#### 前端技术
- **Blob下载** - 处理二进制文件流
- **动态文件名** - 根据导出内容和日期生成文件名
- **中文文件名** - 正确处理中文文件名编码

### 使用说明

1. **导出员工信息**
   - 进入员工管理页面
   - 点击"导出Excel"按钮
   - 自动下载包含所有员工信息的Excel文件

2. **导出考勤报表**
   - 进入考勤管理页面
   - 选择日期范围
   - 点击"导出Excel"按钮
   - 下载该日期范围内的考勤记录

3. **导出薪资报表**
   - 进入薪资管理页面
   - 选择薪资月份
   - 点击"导出Excel"按钮
   - 下载该月份的薪资记录

---

## 操作日志模块

### 功能概述

记录系统中的关键操作，实现数据可追溯性，便于审计和问题排查。

### 后端实现

#### 核心组件

1. **@OperationLogger 注解**
   - 标记需要记录日志的方法
   - 支持自定义操作描述

2. **OperationLogAspect 切面**
   - 使用 AOP 拦截带有 @OperationLogger 注解的方法
   - 自动记录操作信息、参数、执行时间、结果等
   - 从 JWT Token 中获取操作用户
   - 记录 IP 地址
   - 异步保存日志，不影响业务性能

3. **OperationLog 实体**
   - 操作用户、操作描述、方法名
   - 请求参数、IP地址
   - 操作状态（成功/失败）
   - 错误信息、执行时长
   - 操作时间

#### OperationLogController（/api/logs）
- `GET /` - 分页查询操作日志
- `GET /search` - 搜索操作日志（支持多条件）
- `GET /{id}` - 获取日志详情
- `DELETE /{id}` - 删除日志
- `DELETE /batch` - 批量删除日志
- `DELETE /clear` - 清空所有日志

#### OperationLogService
- 分页查询日志
- 多条件搜索（用户名、操作、状态、时间范围）
- 日志删除和清空

### 前端实现

#### 操作日志页面（/logs）

**功能特性**：
- 分页列表展示
- 多条件搜索（用户名、操作描述、状态、时间范围）
- 查看日志详情
- 单个删除
- 批量删除
- 清空所有日志

**列表字段**：
- 操作用户
- 操作描述
- IP地址
- 状态（成功/失败）
- 执行时长
- 操作时间

**详情信息**：
- 完整的方法名
- 请求参数（JSON格式）
- 错误信息（如果失败）

### 记录的操作

已在所有模块的增删改操作上添加日志记录：

**员工模块**：
- 创建员工
- 更新员工信息
- 更新员工状态
- 删除员工

**部门模块**：
- 创建部门
- 更新部门信息
- 删除部门

**岗位模块**：
- 创建岗位
- 更新岗位信息
- 删除岗位

**考勤模块**：
- 打卡
- 创建考勤记录
- 更新考勤记录
- 删除考勤记录

**薪资模块**：
- 生成月度薪资
- 创建薪资记录
- 更新薪资记录
- 确认薪资
- 发放薪资
- 删除薪资记录

**培训模块**：
- 创建培训项目
- 更新培训项目
- 更新培训状态
- 删除培训项目
- 员工报名培训
- 完成培训并提交反馈

**用户模块**：
- 创建用户
- 更新用户信息
- 删除用户

### 使用示例

```java
@PostMapping
@OperationLogger("创建员工")
public ResponseEntity<ApiResponse<EmployeeDTO>> createEmployee(@RequestBody Employee employee) {
    // 业务逻辑
}
```

### 数据库表结构

```sql
sys_operation_log（操作日志表）
- id: 主键
- username: 操作用户
- operation: 操作描述
- method: 方法名
- params: 请求参数
- ip: IP地址
- location: 操作地点
- status: 操作状态
- error_msg: 错误信息
- execution_time: 执行时长
- create_time: 创建时间
```

### 技术实现

#### 后端技术
- **Spring AOP** - 切面编程
- **AspectJ** - 注解和切点
- **JWT** - 获取当前用户
- **Jackson** - 参数序列化

#### 前端技术
- **Ant Design Table** - 数据展示
- **搜索过滤** - 多条件查询
- **批量操作** - 选择和删除

### 优化建议

1. **性能优化**
   - 异步保存日志（已实现）
   - 定期归档历史日志
   - 添加日志保留策略

2. **功能增强**
   - IP地址归属地查询
   - 操作统计分析
   - 日志导出功能
   - 敏感参数脱敏

3. **安全加固**
   - 日志防篡改
   - 访问权限控制
   - 敏感操作告警

---

## 权限控制

### 菜单权限

#### 管理员（ADMIN）
- 数据概览
- 人事管理（员工、部门、岗位、考勤、薪资、培训）
- 系统管理（用户管理）

#### 普通员工（USER）
- 数据概览
- 个人中心（我的信息、我的考勤、我的薪资、我的培训）

### 路由保护
- AdminRoute 组件保护管理员路由
- 普通用户无权访问管理功能
- 添加了根据用户名查询员工信息的接口

---

## API 接口文档

启动后端后访问 Swagger 文档：http://localhost:8080/swagger-ui.html

### 接口示例

#### 获取总体概览
```bash
GET /api/dashboard/overview

Response:
{
  "code": 200,
  "data": {
    "totalEmployees": 50,
    "activeEmployees": 45,
    "totalDepartments": 8,
    "monthAttendanceCount": 900,
    "todayAttendanceCount": 42,
    "monthTotalSalary": 450000.00,
    "totalTrainings": 12
  }
}
```

#### 打卡
```bash
POST /api/attendances/check-in?employeeId=1&checkTime=09:10:00&location=公司
```

#### 生成月度薪资
```bash
POST /api/salaries/generate?employeeId=1&salaryMonth=2024-01
```

---

## 🚀 测试指南

### 启动后端
```bash
cd backend
mvn spring-boot:run
```

### 启动前端
```bash
npm install  # 首次运行需要安装依赖
npm run dev
```

### 访问应用
- 前端地址: http://localhost:5173
- 后端API: http://localhost:8080
- Swagger文档: http://localhost:8080/swagger-ui.html

### 测试账号
- 管理员: `admin` / `admin123`
- 普通员工: `emp001` / `123456`

---

## 📝 待完善功能

### 用户认证集成
以下接口需要集成 Spring Security 后完善：
- `/api/attendances/my` - 获取当前用户考勤
- `/api/attendances/clock-in` - 当前用户打卡
- `/api/salaries/my` - 获取当前用户薪资
- `/api/trainings/my` - 获取当前用户培训

### 功能增强
- ✅ 数据导出功能（Excel）
- ✅ 操作日志模块（已完成所有模块的日志记录）
- 考勤异常申诉功能
- 培训效果评估
- 员工照片上传

---

**最后更新**：2026-03-28
