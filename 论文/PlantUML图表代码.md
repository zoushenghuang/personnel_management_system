# PlantUML 图表代码

## 图3-1：管理员用例图

```plantuml
@startuml
left to right direction
skinparam actorStyle awesome

actor "管理员" as admin

rectangle "企业人事管理系统" {
    usecase "用户认证" as UC1
    usecase "员工管理" as UC2
    usecase "组织架构管理" as UC3
    usecase "考勤管理" as UC4
    usecase "薪资管理" as UC5
    usecase "培训管理" as UC6
    usecase "数据可视化" as UC7
    usecase "系统管理" as UC8
}

admin --> UC1
admin --> UC2
admin --> UC3
admin --> UC4
admin --> UC5
admin --> UC6
admin --> UC7
admin --> UC8

@enduml
```

---

## 图3-2：普通员工用例图

```plantuml
@startuml
left to right direction
skinparam actorStyle awesome

actor "普通员工" as employee

rectangle "企业人事管理系统" {
    
    package "用户管理" {
        usecase "登录系统" as UC1
        usecase "修改密码" as UC2
    }
    
    package "个人信息" {
        usecase "查看个人信息" as UC3
    }
    
    package "考勤管理" {
        usecase "上班打卡" as UC4
        usecase "下班打卡" as UC5
        usecase "查看考勤记录" as UC6
        usecase "查看考勤统计" as UC7
    }
    
    package "薪资查询" {
        usecase "查看薪资记录" as UC8
        usecase "查看薪资明细" as UC9
    }
    
    package "培训查询" {
        usecase "查看培训记录" as UC10
    }
}

employee --> UC1
employee --> UC2
employee --> UC3
employee --> UC4
employee --> UC5
employee --> UC6
employee --> UC7
employee --> UC8
employee --> UC9
employee --> UC10

@enduml
```

---

# 第4章 PlantUML 图表代码

## 图4-1：系统技术架构图（四层架构）

```plantuml
@startuml
!define RECTANGLE class

skinparam rectangle {
    BackgroundColor<<layer1>> LightBlue
    BackgroundColor<<layer2>> LightGreen
    BackgroundColor<<layer3>> LightYellow
    BackgroundColor<<layer4>> LightCoral
}

package "客户端层" <<layer1>> {
    [浏览器\n(Chrome/Firefox/Safari/Edge)]
    [React单页应用]
    [Ant Design UI组件]
    [ECharts图表]
}

package "接口层" <<layer2>> {
    [RESTful API]
    [JWT认证过滤器]
    [全局异常处理]
    [Swagger接口文档]
}

package "应用层" <<layer3>> {
    [Controller层\n接收HTTP请求]
    [Service层\n业务逻辑处理]
    [Repository层\n数据访问接口]
    [Spring AOP\n日志记录]
}

package "数据层" <<layer4>> {
    [Spring Data JPA\nORM框架]
    [MySQL数据库\n数据持久化]
}

[浏览器\n(Chrome/Firefox/Safari/Edge)] --> [React单页应用]
[React单页应用] --> [Ant Design UI组件]
[React单页应用] --> [ECharts图表]

[React单页应用] -down-> [RESTful API] : HTTP/HTTPS
[RESTful API] --> [JWT认证过滤器]
[JWT认证过滤器] --> [全局异常处理]
[全局异常处理] --> [Controller层\n接收HTTP请求]

[Controller层\n接收HTTP请求] --> [Service层\n业务逻辑处理]
[Service层\n业务逻辑处理] --> [Repository层\n数据访问接口]
[Spring AOP\n日志记录] ..> [Service层\n业务逻辑处理] : 切面增强

[Repository层\n数据访问接口] --> [Spring Data JPA\nORM框架]
[Spring Data JPA\nORM框架] --> [MySQL数据库\n数据持久化]

@enduml
```

---

## 图4-2：系统功能结构图（8个功能模块）

```plantuml
@startuml
skinparam rectangle {
    BackgroundColor LightBlue
    BorderColor Black
}

rectangle "企业人事管理系统" as system {
    
    rectangle "用户认证模块" as auth {
        [用户登录]
        [密码修改]
        [权限验证]
    }
    
    rectangle "员工信息管理模块" as employee {
        [员工列表查询]
        [添加员工]
        [修改员工]
        [删除员工]
        [导出员工信息]
    }
    
    rectangle "组织架构管理模块" as org {
        [部门管理]
        [岗位管理]
    }
    
    rectangle "考勤管理模块" as attendance {
        [考勤打卡]
        [考勤记录管理]
        [考勤统计]
        [导出考勤报表]
    }
    
    rectangle "薪资管理模块" as salary {
        [生成月度薪资]
        [薪资记录管理]
        [薪资确认与发放]
        [薪资统计]
        [导出薪资报表]
    }
    
    rectangle "培训管理模块" as training {
        [培训项目管理]
        [员工报名]
        [培训记录查询]
    }
    
    rectangle "数据可视化模块" as dashboard {
        [统计卡片]
        [员工状态分布图]
        [部门人员分布图]
        [考勤趋势图]
        [薪资统计图]
    }
    
    rectangle "系统管理模块" as system_mgmt {
        [用户管理]
        [操作日志]
    }
}

@enduml
```

---

## 图4-3：用户登录流程图

```plantuml
@startuml
start
:用户输入用户名和密码;
:前端发送登录请求;
if (后端验证\n用户名是否存在?) then (否)
  :返回"用户不存在"错误;
  stop
else (是)
  if (验证密码\n是否正确?) then (否)
    :返回"密码错误";
    stop
  else (是)
    :生成JWT Token;
    :返回Token给前端;
    :前端存储Token到localStorage;
    :跳转到系统首页;
    stop
  endif
endif
@enduml
```

---

## 图4-4：员工信息添加流程图

```plantuml
@startuml
start
:管理员点击"添加员工";
:显示员工信息表单;
:填写员工信息;
if (前端表单验证) then (验证失败)
  :显示错误提示;
  backward:返回填写;
else (验证成功)
  :提交到后端;
  if (后端业务验证\n工号唯一性等) then (验证失败)
    :返回错误信息;
    :显示错误提示;
    backward:返回填写;
  else (验证成功)
    :保存到数据库;
    :记录操作日志;
    :返回成功消息;
    :刷新员工列表;
    stop
  endif
endif
@enduml
```

---

## 图4-5：考勤打卡流程图

```plantuml
@startuml
start
:员工点击打卡按钮;
:获取当前时间;
if (判断打卡类型) then (上班打卡)
  if (是否迟到?\n时间>9:05) then (是)
    :记录迟到分钟数;
  else (否)
    :设置状态为正常;
  endif
  :保存考勤记录;
else (下班打卡)
  if (是否早退?\n时间<18:00) then (是)
    :记录早退;
  endif
  :计算工作时长;
  :计算加班时长\n(时间>18:00的部分);
  :保存考勤记录;
endif
:返回打卡成功消息;
:刷新考勤列表;
stop
@enduml
```

---

## 图4-6：薪资核算流程图

```plantuml
@startuml
start
:管理员选择月份和员工;
:查询员工基本工资;
:查询该月考勤记录;
:计算加班费\n(加班小时数×加班费率);
:计算迟到扣款\n(迟到次数×扣款标准);
:计算应发工资\n(基本工资+绩效+加班费+各项补贴);
:计算实发工资\n(应发工资-社保-公积金-个税-迟到扣款-其他扣款);
:保存薪资记录\n(状态:草稿);
:返回成功消息;
:显示薪资详情;
stop
@enduml
```

---

## 图4-7：系统E-R图

```plantuml
@startuml
' 实体定义
entity "用户\n(User)" as user {
  * id : BIGINT <<PK>>
  --
  username : VARCHAR(50)
  password : VARCHAR(255)
  employee_id : BIGINT <<FK>>
  status : TINYINT
  create_time : DATETIME
}

entity "角色\n(Role)" as role {
  * id : BIGINT <<PK>>
  --
  role_name : VARCHAR(50)
  role_code : VARCHAR(50)
  role_desc : VARCHAR(200)
  status : TINYINT
}

entity "用户角色关联\n(UserRole)" as user_role {
  * id : BIGINT <<PK>>
  --
  user_id : BIGINT <<FK>>
  role_id : BIGINT <<FK>>
}

entity "部门\n(Department)" as dept {
  * id : BIGINT <<PK>>
  --
  dept_name : VARCHAR(100)
  dept_code : VARCHAR(50)
  parent_id : BIGINT
  manager_id : BIGINT
  phone : VARCHAR(20)
  email : VARCHAR(100)
}

entity "岗位\n(Position)" as position {
  * id : BIGINT <<PK>>
  --
  position_name : VARCHAR(100)
  position_code : VARCHAR(50)
  dept_id : BIGINT <<FK>>
  level : VARCHAR(20)
  description : VARCHAR(500)
}

entity "员工\n(Employee)" as employee {
  * id : BIGINT <<PK>>
  --
  emp_no : VARCHAR(50)
  name : VARCHAR(50)
  gender : TINYINT
  birth_date : DATE
  id_card : VARCHAR(18)
  phone : VARCHAR(20)
  email : VARCHAR(100)
  dept_id : BIGINT <<FK>>
  position_id : BIGINT <<FK>>
  hire_date : DATE
  status : TINYINT
  education : VARCHAR(20)
}

entity "考勤\n(Attendance)" as attendance {
  * id : BIGINT <<PK>>
  --
  employee_id : BIGINT <<FK>>
  attendance_date : DATE
  check_in_time : TIME
  check_out_time : TIME
  work_hours : DECIMAL(4,2)
  status : VARCHAR(20)
}

entity "薪资\n(Salary)" as salary {
  * id : BIGINT <<PK>>
  --
  employee_id : BIGINT <<FK>>
  salary_month : VARCHAR(7)
  base_salary : DECIMAL(10,2)
  bonus : DECIMAL(10,2)
  allowance : DECIMAL(10,2)
  overtime_pay : DECIMAL(10,2)
  deduction : DECIMAL(10,2)
  actual_salary : DECIMAL(10,2)
  status : VARCHAR(20)
}

entity "培训\n(Training)" as training {
  * id : BIGINT <<PK>>
  --
  title : VARCHAR(200)
  content : TEXT
  trainer : VARCHAR(100)
  location : VARCHAR(200)
  start_date : DATETIME
  end_date : DATETIME
  max_participants : INT
  status : VARCHAR(20)
}

entity "员工培训记录\n(EmployeeTraining)" as emp_training {
  * id : BIGINT <<PK>>
  --
  employee_id : BIGINT <<FK>>
  training_id : BIGINT <<FK>>
  status : VARCHAR(20)
  score : DECIMAL(5,2)
  result : VARCHAR(20)
  feedback : TEXT
}

entity "操作日志\n(OperationLog)" as log {
  * id : BIGINT <<PK>>
  --
  username : VARCHAR(50)
  operation : VARCHAR(100)
  method : VARCHAR(200)
  params : TEXT
  ip : VARCHAR(50)
  status : VARCHAR(20)
  execution_time : BIGINT
  create_time : DATETIME
}

' 关系定义
user ||--o{ user_role : "拥有"
role ||--o{ user_role : "分配给"
user ||--|| employee : "关联"
dept ||--o{ employee : "包含"
position ||--o{ employee : "包含"
dept ||--o{ position : "包含"
employee ||--o{ attendance : "有"
employee ||--o{ salary : "有"
employee ||--o{ emp_training : "参加"
training ||--o{ emp_training : "包含"

@enduml
```

---

## 图4-8：管理员界面系统结构图

```plantuml
@startuml
skinparam rectangle {
    BackgroundColor LightBlue
    BorderColor Black
}

rectangle "管理员界面" as admin {
    rectangle "顶部导航栏" as top_nav
    rectangle "左侧菜单栏" as left_menu
    
    rectangle "主界面" as main_area {
        [数据概览]
        [员工管理]
        [部门管理]
        [岗位管理]
        [考勤管理]
        [薪资管理]
        [培训管理]
        [用户管理]
        [操作日志]
    }
}

top_nav -down-> main_area
left_menu -right-> main_area

[数据概览] -down-> [统计卡片\n图表展示]
[员工管理] -down-> [员工列表\n增删改查\n导出Excel]
[部门管理] -down-> [部门列表\n增删改查]
[岗位管理] -down-> [岗位列表\n增删改查]
[考勤管理] -down-> [考勤记录\n增删改查\n导出报表]
[薪资管理] -down-> [薪资记录\n核算发放\n导出报表]
[培训管理] -down-> [培训项目\n分配员工]
[用户管理] -down-> [用户列表\n增删改查]
[操作日志] -down-> [日志查询\n日志详情]

@enduml
```

---

## 图4-9：员工界面系统结构图

```plantuml
@startuml
skinparam rectangle {
    BackgroundColor LightGreen
    BorderColor Black
}

rectangle "员工界面" as employee {
    rectangle "顶部导航栏" as top_nav
    rectangle "左侧菜单栏" as left_menu
    
    rectangle "主界面" as main_area {
        [个人信息]
        [我的考勤]
        [我的薪资]
        [我的培训]
        [修改密码]
    }
}

top_nav -down-> main_area
left_menu -right-> main_area

[个人信息] -down-> [基本信息\n工作信息\n教育背景]
[我的考勤] -down-> [考勤打卡\n考勤记录\n考勤统计]
[我的薪资] -down-> [薪资记录\n薪资详情]
[我的培训] -down-> [培训记录\n培训详情]
[修改密码] -down-> [密码修改表单]

@enduml
```

---

## 使用方法

1. **在线PlantUML编辑器**：
   - 访问：https://www.planttext.com/
   - 或访问：http://www.plantuml.com/plantuml/uml/
   - 将上面的代码复制粘贴进去
   - 点击生成，即可看到图形
   - 可以导出为PNG、SVG等格式

2. **VS Code插件**：
   - 安装 "PlantUML" 插件
   - 创建 .puml 文件，粘贴代码
   - 按 Alt+D 预览图形

3. **IDEA插件**：
   - 安装 "PlantUML integration" 插件
   - 创建 .puml 文件，粘贴代码
   - 右键选择预览

---

## 注意事项

1. 所有代码都已经过优化，可以直接使用
2. 如果某些图显示不完整，可以调整 skinparam 参数
3. E-R图使用了 entity 语法，更符合数据库设计规范
4. 流程图使用了 activity diagram 语法，更清晰直观

---

**生成图片后，将图片插入到论文的相应位置即可！**
