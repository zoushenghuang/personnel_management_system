package com.example.chartboardbackend.service;

import com.example.chartboardbackend.entity.Attendance;
import com.example.chartboardbackend.entity.Department;
import com.example.chartboardbackend.entity.Employee;
import com.example.chartboardbackend.entity.Salary;
import com.example.chartboardbackend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private SalaryRepository salaryRepository;

    @Autowired
    private TrainingRepository trainingRepository;

    /**
     * 获取总体概览数据
     */
    public Map<String, Object> getOverviewData() {
        Map<String, Object> data = new HashMap<>();

        // 员工总数
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countActiveEmployees();

        // 部门总数
        long totalDepartments = departmentRepository.count();

        // 本月考勤数据
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        List<Attendance> monthAttendances = attendanceRepository.findByDateRange(monthStart, now);
        long todayAttendance = attendanceRepository.countByAttendanceDate(now);

        // 本月薪资数据
        String currentMonth = now.format(DateTimeFormatter.ofPattern("yyyy-MM"));
        List<Salary> monthSalaries = salaryRepository.findBySalaryMonth(currentMonth);
        BigDecimal totalSalary = monthSalaries.stream()
                .map(Salary::getNetSalary)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 培训项目数
        long totalTrainings = trainingRepository.count();

        data.put("totalEmployees", totalEmployees);
        data.put("activeEmployees", activeEmployees);
        data.put("totalDepartments", totalDepartments);
        data.put("monthAttendanceCount", monthAttendances.size());
        data.put("todayAttendanceCount", todayAttendance);
        data.put("monthTotalSalary", totalSalary);
        data.put("totalTrainings", totalTrainings);

        return data;
    }

    /**
     * 获取员工统计数据
     */
    public Map<String, Object> getEmployeeStats() {
        Map<String, Object> data = new HashMap<>();

        List<Employee> allEmployees = employeeRepository.findAll();

        // 按状态统计
        Map<String, Long> statusStats = allEmployees.stream()
                .collect(Collectors.groupingBy(
                        e -> getStatusText(e.getStatus()),
                        Collectors.counting()
                ));

        // 按性别统计
        Map<String, Long> genderStats = allEmployees.stream()
                .filter(e -> e.getGender() != null)
                .collect(Collectors.groupingBy(
                        e -> getGenderText(e.getGender()),
                        Collectors.counting()
                ));

        data.put("statusStats", statusStats);
        data.put("genderStats", genderStats);
        data.put("total", allEmployees.size());

        return data;
    }

    /**
     * 获取考勤趋势数据
     */
    public Map<String, Object> getAttendanceTrend(Integer days) {
        Map<String, Object> data = new HashMap<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);

        List<Attendance> attendances = attendanceRepository.findByDateRange(startDate, endDate);

        // 按日期分组统计
        Map<LocalDate, Long> dailyCount = attendances.stream()
                .collect(Collectors.groupingBy(
                        Attendance::getAttendanceDate,
                        Collectors.counting()
                ));

        // 按日期分组统计迟到
        Map<LocalDate, Long> lateCount = attendances.stream()
                .filter(a -> Boolean.TRUE.equals(a.getIsLate()))
                .collect(Collectors.groupingBy(
                        Attendance::getAttendanceDate,
                        Collectors.counting()
                ));

        // 生成完整日期序列
        List<Map<String, Object>> trendData = new ArrayList<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            Map<String, Object> dayData = new HashMap<>();
            dayData.put("date", date.toString());
            dayData.put("count", dailyCount.getOrDefault(date, 0L));
            dayData.put("lateCount", lateCount.getOrDefault(date, 0L));
            trendData.add(dayData);
        }

        data.put("trend", trendData);
        data.put("totalCount", attendances.size());
        data.put("totalLate", attendances.stream().filter(a -> Boolean.TRUE.equals(a.getIsLate())).count());

        return data;
    }

    /**
     * 获取薪资统计数据
     */
    public Map<String, Object> getSalaryStats(Integer months) {
        Map<String, Object> data = new HashMap<>();
        LocalDate now = LocalDate.now();

        List<Map<String, Object>> monthlyStats = new ArrayList<>();

        for (int i = months - 1; i >= 0; i--) {
            LocalDate monthDate = now.minusMonths(i);
            String monthStr = monthDate.format(DateTimeFormatter.ofPattern("yyyy-MM"));

            List<Salary> salaries = salaryRepository.findBySalaryMonth(monthStr);

            BigDecimal totalSalary = salaries.stream()
                    .map(Salary::getNetSalary)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal avgSalary = salaries.isEmpty() ? BigDecimal.ZERO :
                    totalSalary.divide(BigDecimal.valueOf(salaries.size()), 2, RoundingMode.HALF_UP);

            Map<String, Object> monthData = new HashMap<>();
            monthData.put("month", monthStr);
            monthData.put("totalSalary", totalSalary);
            monthData.put("avgSalary", avgSalary);
            monthData.put("count", salaries.size());

            monthlyStats.add(monthData);
        }

        data.put("monthlyStats", monthlyStats);

        return data;
    }

    /**
     * 获取部门人员分布
     */
    public Map<String, Object> getDepartmentDistribution() {
        Map<String, Object> data = new HashMap<>();

        List<Department> departments = departmentRepository.findAll();
        List<Employee> employees = employeeRepository.findAll();

        List<Map<String, Object>> distribution = departments.stream()
                .map(dept -> {
                    long count = employees.stream()
                            .filter(emp -> dept.getId().equals(emp.getDeptId()))
                            .count();

                    Map<String, Object> deptData = new HashMap<>();
                    deptData.put("deptName", dept.getDeptName());
                    deptData.put("count", count);
                    return deptData;
                })
                .filter(d -> (Long) d.get("count") > 0)
                .collect(Collectors.toList());

        data.put("distribution", distribution);

        return data;
    }

    private String getStatusText(Integer status) {
        if (status == null) return "未知";
        return switch (status) {
            case 0 -> "离职";
            case 1 -> "在职";
            case 2 -> "试用期";
            default -> "未知";
        };
    }

    private String getGenderText(Integer gender) {
        if (gender == null) return "未知";
        return switch (gender) {
            case 0 -> "女";
            case 1 -> "男";
            default -> "未知";
        };
    }
}
