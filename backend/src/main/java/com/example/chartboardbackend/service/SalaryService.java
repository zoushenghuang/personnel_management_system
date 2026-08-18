package com.example.chartboardbackend.service;

import com.example.chartboardbackend.dto.SalaryDTO;
import com.example.chartboardbackend.entity.Salary;
import com.example.chartboardbackend.entity.Employee;
import com.example.chartboardbackend.repository.SalaryRepository;
import com.example.chartboardbackend.repository.EmployeeRepository;
import com.example.chartboardbackend.repository.AttendanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SalaryService {
    
    private final SalaryRepository salaryRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final com.example.chartboardbackend.repository.UserRepository userRepository;
    private final com.example.chartboardbackend.util.JwtUtil jwtUtil;
    
    /**
     * 获取所有薪资记录
     */
    public List<SalaryDTO> getAllSalaries() {
        return salaryRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 根据ID获取薪资记录
     */
    public SalaryDTO getSalaryById(Long id) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("薪资记录不存在，ID: " + id));
        return convertToDTO(salary);
    }
    
    /**
     * 根据员工ID获取薪资记录
     */
    public List<SalaryDTO> getSalariesByEmployee(Long employeeId) {
        return salaryRepository.findByEmployeeId(employeeId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 根据月份获取薪资记录
     */
    public List<SalaryDTO> getSalariesByMonth(String salaryMonth) {
        return salaryRepository.findBySalaryMonth(salaryMonth).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 根据月份和状态获取薪资记录
     */
    public List<SalaryDTO> getSalariesByMonthAndStatus(String salaryMonth, String status) {
        return salaryRepository.findBySalaryMonthAndStatus(salaryMonth, status).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 自动生成月度薪资（基于考勤数据）
     */
    @Transactional
    public SalaryDTO generateMonthlySalary(Long employeeId, String salaryMonth) {
        // 检查是否已存在该月薪资记录
        salaryRepository.findByEmployeeIdAndSalaryMonth(employeeId, salaryMonth)
                .ifPresent(s -> {
                    throw new RuntimeException("该员工在此月份已有薪资记录");
                });
        
        // 获取员工信息
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("员工不存在，ID: " + employeeId));
        
        // 计算日期范围
        LocalDate startDate = LocalDate.parse(salaryMonth + "-01");
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        
        // 获取考勤数据
        Long attendanceDays = attendanceRepository.countAttendanceDays(employeeId, startDate, endDate);
        Double overtimeHours = attendanceRepository.sumOvertimeHours(employeeId, startDate, endDate);
        Long lateDays = attendanceRepository.countLateDays(employeeId, startDate, endDate);
        
        // 创建薪资记录
        Salary salary = new Salary();
        salary.setEmployeeId(employeeId);
        salary.setSalaryMonth(salaryMonth);
        salary.setAttendanceDays(attendanceDays.intValue());
        salary.setOvertimeHours(overtimeHours);
        
        // 基本工资（这里使用固定值，实际应该从员工岗位配置中获取）
        BigDecimal baseSalary = new BigDecimal("8000.00");
        salary.setBaseSalary(baseSalary);
        
        // 绩效工资
        BigDecimal performanceSalary = new BigDecimal("2000.00");
        salary.setPerformanceSalary(performanceSalary);
        
        // 加班费（每小时50元）
        BigDecimal overtimePay = BigDecimal.valueOf(overtimeHours * 50);
        salary.setOvertimePay(overtimePay);
        
        // 补贴
        salary.setMealAllowance(new BigDecimal("300.00"));
        salary.setTransportAllowance(new BigDecimal("200.00"));
        salary.setOtherAllowance(BigDecimal.ZERO);
        
        // 扣款
        salary.setSocialSecurity(new BigDecimal("800.00"));
        salary.setHousingFund(new BigDecimal("600.00"));
        
        // 迟到扣款（每次50元）
        BigDecimal lateDeduction = BigDecimal.valueOf(lateDays * 50);
        salary.setLateDeduction(lateDeduction);
        salary.setAbsenceDeduction(BigDecimal.ZERO);
        salary.setOtherDeduction(BigDecimal.ZERO);
        
        // 计算应发工资
        BigDecimal grossSalary = baseSalary
                .add(performanceSalary)
                .add(overtimePay)
                .add(salary.getMealAllowance())
                .add(salary.getTransportAllowance())
                .add(salary.getOtherAllowance());
        salary.setGrossSalary(grossSalary);
        
        // 计算个税（简化计算，实际应该按照税率表计算）
        BigDecimal taxableIncome = grossSalary.subtract(new BigDecimal("5000.00")); // 起征点5000
        BigDecimal personalTax = taxableIncome.compareTo(BigDecimal.ZERO) > 0 
                ? taxableIncome.multiply(new BigDecimal("0.1")) 
                : BigDecimal.ZERO;
        salary.setPersonalTax(personalTax);
        
        // 计算实发工资
        BigDecimal netSalary = grossSalary
                .subtract(salary.getSocialSecurity())
                .subtract(salary.getHousingFund())
                .subtract(personalTax)
                .subtract(lateDeduction)
                .subtract(salary.getAbsenceDeduction())
                .subtract(salary.getOtherDeduction());
        salary.setNetSalary(netSalary);
        
        salary.setStatus("草稿");
        
        salary = salaryRepository.save(salary);
        return convertToDTO(salary);
    }
    
    /**
     * 创建薪资记录
     */
    @Transactional
    public SalaryDTO createSalary(Salary salary) {
        // 验证员工是否存在
        employeeRepository.findById(salary.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("员工不存在，ID: " + salary.getEmployeeId()));
        
        // 检查是否已存在该月薪资记录
        Long employeeId = salary.getEmployeeId();
        String salaryMonth = salary.getSalaryMonth();
        salaryRepository.findByEmployeeIdAndSalaryMonth(employeeId, salaryMonth)
                .ifPresent(s -> {
                    throw new RuntimeException("该员工在此月份已有薪资记录");
                });
        
        Salary savedSalary = salaryRepository.save(salary);
        return convertToDTO(savedSalary);
    }
    
    /**
     * 更新薪资记录
     */
    @Transactional
    public SalaryDTO updateSalary(Long id, Salary salary) {
        Salary existingSalary = salaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("薪资记录不存在，ID: " + id));
        
        // 已发放的薪资不允许修改
        if ("已发放".equals(existingSalary.getStatus())) {
            throw new RuntimeException("已发放的薪资不允许修改");
        }
        
        BeanUtils.copyProperties(salary, existingSalary, "id", "createTime");
        existingSalary = salaryRepository.save(existingSalary);
        return convertToDTO(existingSalary);
    }
    
    /**
     * 确认薪资
     */
    @Transactional
    public SalaryDTO confirmSalary(Long id) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("薪资记录不存在，ID: " + id));
        
        salary.setStatus("已确认");
        salary = salaryRepository.save(salary);
        return convertToDTO(salary);
    }
    
    /**
     * 发放薪资
     */
    @Transactional
    public SalaryDTO paySalary(Long id) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("薪资记录不存在，ID: " + id));
        
        if (!"已确认".equals(salary.getStatus())) {
            throw new RuntimeException("只有已确认的薪资才能发放");
        }
        
        salary.setStatus("已发放");
        salary.setPaymentDate(java.time.LocalDateTime.now());
        salary = salaryRepository.save(salary);
        return convertToDTO(salary);
    }
    
    /**
     * 删除薪资记录
     */
    @Transactional
    public void deleteSalary(Long id) {
        Salary salary = salaryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("薪资记录不存在，ID: " + id));
        
        // 已发放的薪资不允许删除
        if ("已发放".equals(salary.getStatus())) {
            throw new RuntimeException("已发放的薪资不允许删除");
        }
        
        salaryRepository.deleteById(id);
    }
    
    /**
     * 统计月度薪资数据
     */
    public SalaryDTO getMonthlyStatistics(String salaryMonth) {
        Double totalSalary = salaryRepository.sumNetSalaryByMonth(salaryMonth);
        Double avgSalary = salaryRepository.avgNetSalaryByMonth(salaryMonth);
        
        SalaryDTO dto = new SalaryDTO();
        dto.setSalaryMonth(salaryMonth);
        dto.setRemark(String.format("薪资总额: %.2f, 人均薪资: %.2f", totalSalary, avgSalary));
        
        return dto;
    }

    /**
     * 获取当前用户的薪资记录
     */
    public List<SalaryDTO> getMySalaries(String month, String authHeader) {
        // 从 Authorization header 中提取 token
        String token = authHeader.replace("Bearer ", "");
        
        // 从 token 中获取用户名
        String username = jwtUtil.getUsernameFromToken(token);
        
        // 根据用户名查找用户
        com.example.chartboardbackend.entity.User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("用户不存在: " + username));
        
        // 获取员工ID
        Long employeeId = user.getEmployeeId();
        if (employeeId == null) {
            throw new RuntimeException("当前用户未关联员工信息");
        }
        
        // 查询该员工指定月份的薪资记录
        return salaryRepository.findByEmployeeIdAndSalaryMonth(employeeId, month)
                .map(salary -> List.of(convertToDTO(salary)))
                .orElse(List.of());
    }
    
    /**
     * 转换为DTO
     */
    private SalaryDTO convertToDTO(Salary salary) {
        SalaryDTO dto = new SalaryDTO();
        BeanUtils.copyProperties(salary, dto);
        
        // 加载员工信息
        employeeRepository.findById(salary.getEmployeeId()).ifPresent(employee -> {
            dto.setEmployeeName(employee.getName());
            dto.setEmployeeNo(employee.getEmpNo());
            if (employee.getDeptId() != null) {
                dto.setDepartmentName(employee.getDeptId().toString());
            }
        });
        
        return dto;
    }
}
