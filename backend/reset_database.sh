#!/bin/bash

# 企业人事管理系统 - 数据库重置脚本
# 用于快速重新初始化数据库

echo "================================"
echo "企业人事管理系统 - 数据库重置"
echo "================================"
echo ""

# 数据库配置
DB_NAME="hr_management"
DB_USER="root"

# 提示用户确认
read -p "此操作将删除并重建数据库 $DB_NAME，是否继续？(y/n): " confirm

if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    echo "操作已取消"
    exit 0
fi

echo ""
echo "正在重置数据库..."

# 执行初始化脚本
mysql -u $DB_USER -p $DB_NAME < init_hr_data.sql

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 数据库重置成功！"
    echo ""
    echo "测试账号："
    echo "  管理员 - 用户名: admin, 密码: admin123"
    echo "  普通员工1 - 用户名: user, 密码: user123"
    echo "  普通员工2 - 用户名: zoushenghuang, 密码: user123"
    echo ""
else
    echo ""
    echo "❌ 数据库重置失败，请检查错误信息"
    exit 1
fi
