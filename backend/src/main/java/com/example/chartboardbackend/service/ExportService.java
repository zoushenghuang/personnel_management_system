package com.example.chartboardbackend.service;

import com.example.chartboardbackend.entity.Attendance;
import com.example.chartboardbackend.entity.Employee;
import com.example.chartboardbackend.entity.Salary;
import com.example.chartboardbackend.repository.AttendanceRepository;
import com.example.chartboardbackend.repository.DepartmentRepository;
import com.example.chartboardbackend.repository.EmployeeRepository;
import com.example.chartboardbackend.repository.PositionRepository;
import com.example.chartboardbackend.repository.SalaryRepository;
import com.example.chartboardbackend.util.ExcelExportUtil;
import org.apache.poi.ss.usermodel.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

@Service
public class ExportService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private PositionRepository positionRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private SalaryRepository salaryRepository;

    /**
     * 导出员工信息
     */
    public byte[] exportEmployees() throws IOException {
        List<Employee> employees = employeeRepository.findAll();

        Workbook workbook = ExcelExportUtil.createWorkbook();
        Sheet sheet = workbook.createSheet("员工信息");

        // 创建样式
        CellStyle headerStyle = ExcelExportUtil.createHeaderStyle(workbook);
        CellStyle dataStyle = ExcelExportUtil.createDataStyle(workbook);

        // 创建表头
        String[] headers = {"工号", "姓名", "性别", "出生日期", "手机号", "邮箱", "部门", "岗位", 
                           "入职日期", "状态", "学历", "专业", "地址"};
        ExcelExportUtil.createHeaderRow(sheet, headers, headerStyle);

        // 填充数据
        int rowNum = 1;
        for (Employee emp : employees) {
            Row row = sheet.createRow(rowNum++);
            int colNum = 0;

            Cell cell0 = row.createCell(colNum++);
            cell0.setCellValue(emp.getEmpNo());
            cell0.setCellStyle(dataStyle);

            Cell cell1 = row.createCell(colNum++);
            cell1.setCellValue(emp.getName());
            cell1.setCellStyle(dataStyle);

            Cell cell2 = row.createCell(colNum++);
            cell2.setCellValue(getGenderText(emp.getGender()));
            cell2.setCellStyle(dataStyle);

            Cell cell3 = row.createCell(colNum++);
            ExcelExportUtil.setCellValue(cell3, emp.getBirthDate());
            cell3.setCellStyle(dataStyle);

            Cell cell4 = row.createCell(colNum++);
            cell4.setCellValue(emp.getPhone());
            cell4.setCellStyle(dataStyle);

            Cell cell5 = row.createCell(colNum++);
            cell5.setCellValue(emp.getEmail());
            cell5.setCellStyle(dataStyle);

            Cell cell6 = row.createCell(colNum++);
            cell6.setCellValue(getDepartmentName(emp.getDeptId()));
            cell6.setCellStyle(dataStyle);

            Cell cell7 = row.createCell(colNum++);
            cell7.setCellValue(getPositionName(emp.getPositionId()));
            cell7.setCellStyle(dataStyle);

            Cell cell8 = row.createCell(colNum++);
            ExcelExportUtil.setCellValue(cell8, emp.getHireDate());
            cell8.setCellStyle(dataStyle);

            Cell cell9 = row.createCell(colNum++);
            cell9.setCellValue(getStatusText(emp.getStatus()));
            cell9.setCellStyle(dataStyle);

            Cell cell10 = row.createCell(colNum++);
            cell10.setCellValue(emp.getEducation());
            cell10.setCellStyle(dataStyle);

            Cell cell11 = row.createCell(colNum++);
            cell11.setCellValue(emp.getMajor());
            cell11.setCellStyle(dataStyle);

            Cell cell12 = row.createCell(colNum++);
            cell12.setCellValue(emp.getAddress());
            cell12.setCellStyle(dataStyle);
        }

        // 自动调整列宽
        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
            sheet.setColumnWidth(i, sheet.getColumnWidth(i) + 1000);
        }

        return ExcelExportUtil.workbookToBytes(workbook);
    }

    /**
     * 导出考勤报表
     */
    public byte[] exportAttendance(LocalDate startDate, LocalDate endDate) throws IOException {
        List<Attendance> attendances = attendanceRepository.findByAttendanceDateBetween(startDate, endDate);

        Workbook workbook = ExcelExportUtil.createWorkbook();
        Sheet sheet = workbook.createSheet("考勤报表");

        CellStyle headerStyle = ExcelExportUtil.createHeaderStyle(workbook);
        CellStyle dataStyle = ExcelExportUtil.createDataStyle(workbook);

        String[] headers = {"员工工号", "员工姓名", "考勤日期", "上班打卡", "下班打卡", 
                           "工作时长", "加班时长", "考勤状态", "是否迟到", "是否早退", "备注"};
        ExcelExportUtil.createHeaderRow(sheet, headers, headerStyle);

        int rowNum = 1;
        for (Attendance att : attendances) {
            Employee emp = employeeRepository.findById(att.getEmployeeId()).orElse(null);
            if (emp == null) continue;

            Row row = sheet.createRow(rowNum++);
            int colNum = 0;

            Cell cell0 = row.createCell(colNum++);
            cell0.setCellValue(emp.getEmpNo());
            cell0.setCellStyle(dataStyle);

            Cell cell1 = row.createCell(colNum++);
            cell1.setCellValue(emp.getName());
            cell1.setCellStyle(dataStyle);

            Cell cell2 = row.createCell(colNum++);
            ExcelExportUtil.setCellValue(cell2, att.getAttendanceDate());
            cell2.setCellStyle(dataStyle);

            Cell cell3 = row.createCell(colNum++);
            cell3.setCellValue(att.getCheckInTime() != null ? att.getCheckInTime().toString() : "");
            cell3.setCellStyle(dataStyle);

            Cell cell4 = row.createCell(colNum++);
            cell4.setCellValue(att.getCheckOutTime() != null ? att.getCheckOutTime().toString() : "");
            cell4.setCellStyle(dataStyle);

            Cell cell5 = row.createCell(colNum++);
            cell5.setCellValue(att.getWorkHours() != null ? att.getWorkHours() : 0);
            cell5.setCellStyle(dataStyle);

            Cell cell6 = row.createCell(colNum++);
            cell6.setCellValue(att.getOvertimeHours() != null ? att.getOvertimeHours() : 0);
            cell6.setCellStyle(dataStyle);

            Cell cell7 = row.createCell(colNum++);
            cell7.setCellValue(att.getStatus());
            cell7.setCellStyle(dataStyle);

            Cell cell8 = row.createCell(colNum++);
            cell8.setCellValue(Boolean.TRUE.equals(att.getIsLate()) ? "是" : "否");
            cell8.setCellStyle(dataStyle);

            Cell cell9 = row.createCell(colNum++);
            cell9.setCellValue(Boolean.TRUE.equals(att.getIsEarlyLeave()) ? "是" : "否");
            cell9.setCellStyle(dataStyle);

            Cell cell10 = row.createCell(colNum++);
            cell10.setCellValue(att.getRemark());
            cell10.setCellStyle(dataStyle);
        }

        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
            sheet.setColumnWidth(i, sheet.getColumnWidth(i) + 1000);
        }

        return ExcelExportUtil.workbookToBytes(workbook);
    }

    /**
     * 导出薪资报表
     */
    public byte[] exportSalary(String salaryMonth) throws IOException {
        List<Salary> salaries = salaryRepository.findBySalaryMonth(salaryMonth);

        Workbook workbook = ExcelExportUtil.createWorkbook();
        Sheet sheet = workbook.createSheet("薪资报表");

        CellStyle headerStyle = ExcelExportUtil.createHeaderStyle(workbook);
        CellStyle dataStyle = ExcelExportUtil.createDataStyle(workbook);

        String[] headers = {"员工工号", "员工姓名", "薪资月份", "基本工资", "绩效工资", "加班费", 
                           "餐补", "交通补贴", "社保", "公积金", "个税", "应发工资", "实发工资", "状态"};
        ExcelExportUtil.createHeaderRow(sheet, headers, headerStyle);

        int rowNum = 1;
        for (Salary salary : salaries) {
            Employee emp = employeeRepository.findById(salary.getEmployeeId()).orElse(null);
            if (emp == null) continue;

            Row row = sheet.createRow(rowNum++);
            int colNum = 0;

            Cell cell0 = row.createCell(colNum++);
            cell0.setCellValue(emp.getEmpNo());
            cell0.setCellStyle(dataStyle);

            Cell cell1 = row.createCell(colNum++);
            cell1.setCellValue(emp.getName());
            cell1.setCellStyle(dataStyle);

            Cell cell2 = row.createCell(colNum++);
            cell2.setCellValue(salary.getSalaryMonth());
            cell2.setCellStyle(dataStyle);

            Cell cell3 = row.createCell(colNum++);
            cell3.setCellValue(salary.getBaseSalary() != null ? salary.getBaseSalary().doubleValue() : 0);
            cell3.setCellStyle(dataStyle);

            Cell cell4 = row.createCell(colNum++);
            cell4.setCellValue(salary.getPerformanceSalary() != null ? salary.getPerformanceSalary().doubleValue() : 0);
            cell4.setCellStyle(dataStyle);

            Cell cell5 = row.createCell(colNum++);
            cell5.setCellValue(salary.getOvertimePay() != null ? salary.getOvertimePay().doubleValue() : 0);
            cell5.setCellStyle(dataStyle);

            Cell cell6 = row.createCell(colNum++);
            cell6.setCellValue(salary.getMealAllowance() != null ? salary.getMealAllowance().doubleValue() : 0);
            cell6.setCellStyle(dataStyle);

            Cell cell7 = row.createCell(colNum++);
            cell7.setCellValue(salary.getTransportAllowance() != null ? salary.getTransportAllowance().doubleValue() : 0);
            cell7.setCellStyle(dataStyle);

            Cell cell8 = row.createCell(colNum++);
            cell8.setCellValue(salary.getSocialSecurity() != null ? salary.getSocialSecurity().doubleValue() : 0);
            cell8.setCellStyle(dataStyle);

            Cell cell9 = row.createCell(colNum++);
            cell9.setCellValue(salary.getHousingFund() != null ? salary.getHousingFund().doubleValue() : 0);
            cell9.setCellStyle(dataStyle);

            Cell cell10 = row.createCell(colNum++);
            cell10.setCellValue(salary.getPersonalTax() != null ? salary.getPersonalTax().doubleValue() : 0);
            cell10.setCellStyle(dataStyle);

            Cell cell11 = row.createCell(colNum++);
            cell11.setCellValue(salary.getGrossSalary() != null ? salary.getGrossSalary().doubleValue() : 0);
            cell11.setCellStyle(dataStyle);

            Cell cell12 = row.createCell(colNum++);
            cell12.setCellValue(salary.getNetSalary() != null ? salary.getNetSalary().doubleValue() : 0);
            cell12.setCellStyle(dataStyle);

            Cell cell13 = row.createCell(colNum++);
            cell13.setCellValue(salary.getStatus());
            cell13.setCellStyle(dataStyle);
        }

        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
            sheet.setColumnWidth(i, sheet.getColumnWidth(i) + 1000);
        }

        return ExcelExportUtil.workbookToBytes(workbook);
    }

    private String getDepartmentName(Long deptId) {
        if (deptId == null) return "";
        return departmentRepository.findById(deptId)
                .map(dept -> dept.getDeptName())
                .orElse("");
    }

    private String getPositionName(Long positionId) {
        if (positionId == null) return "";
        return positionRepository.findById(positionId)
                .map(pos -> pos.getPositionName())
                .orElse("");
    }

    private String getGenderText(Integer gender) {
        if (gender == null) return "";
        return gender == 1 ? "男" : "女";
    }

    private String getStatusText(Integer status) {
        if (status == null) return "";
        return switch (status) {
            case 0 -> "离职";
            case 1 -> "在职";
            case 2 -> "试用期";
            default -> "未知";
        };
    }
}
