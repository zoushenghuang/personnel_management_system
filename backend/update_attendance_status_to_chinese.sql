-- 更新考勤状态为中文
-- 执行方法：mysql -u root -p hr_management < backend/update_attendance_status_to_chinese.sql

USE hr_management;

-- 更新考勤记录表的状态为中文
UPDATE hr_attendance SET status = '正常' WHERE status = 'NORMAL';
UPDATE hr_attendance SET status = '迟到' WHERE status = 'LATE';
UPDATE hr_attendance SET status = '早退' WHERE status = 'EARLY';
UPDATE hr_attendance SET status = '缺勤' WHERE status = 'ABSENT';
UPDATE hr_attendance SET status = '请假' WHERE status = 'LEAVE';
UPDATE hr_attendance SET status = '出差' WHERE status = 'BUSINESS_TRIP';

-- 查看更新结果
SELECT DISTINCT status FROM hr_attendance;

SELECT '考勤状态已更新为中文！' AS message;
