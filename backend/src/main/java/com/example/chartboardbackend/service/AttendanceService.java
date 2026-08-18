package com.example.chartboardbackend.service;

import com.example.chartboardbackend.dto.AttendanceDTO;
import com.example.chartboardbackend.entity.Attendance;
import com.example.chartboardbackend.entity.Employee;
import com.example.chartboardbackend.entity.User;
import com.example.chartboardbackend.repository.AttendanceRepository;
import com.example.chartboardbackend.repository.EmployeeRepository;
import com.example.chartboardbackend.repository.UserRepository;
import com.example.chartboardbackend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {
    
    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    
    // 标准上班时间
    private static final LocalTime STANDARD_CHECK_IN_TIME = LocalTime.of(9, 0);
    private static final LocalTime STANDARD_CHECK_OUT_TIME = LocalTime.of(18, 0);
    private static final int LATE_TOLERANCE_MINUTES = 5; // 迟到容忍时间
    
    /**
     * 获取所有考勤记录
     */
    public List<AttendanceDTO> getAllAttendances() {
        return attendanceRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 根据ID获取考勤记录
     */
    public AttendanceDTO getAttendanceById(Long id) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("考勤记录不存在，ID: " + id));
        return convertToDTO(attendance);
    }
    
    /**
     * 根据员工ID和日期范围查询考勤记录
     */
    public List<AttendanceDTO> getAttendancesByEmployeeAndDateRange(Long employeeId, LocalDate startDate, LocalDate endDate) {
        return attendanceRepository.findByEmployeeIdAndAttendanceDateBetween(employeeId, startDate, endDate)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 根据日期范围查询考勤记录
     */
    public List<AttendanceDTO> getAttendancesByDateRange(LocalDate startDate, LocalDate endDate) {
        return attendanceRepository.findByAttendanceDateBetween(startDate, endDate)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 打卡（上班或下班）
     */
    @Transactional
    public AttendanceDTO checkIn(Long employeeId, LocalTime checkTime, String location) {
        LocalDate today = LocalDate.now();
        
        // 查找今天的考勤记录
        Attendance attendance = attendanceRepository
                .findByEmployeeIdAndAttendanceDate(employeeId, today)
                .orElse(new Attendance());
        
        if (attendance.getId() == null) {
            // 新建考勤记录（上班打卡）
            attendance.setEmployeeId(employeeId);
            attendance.setAttendanceDate(today);
            attendance.setCheckInTime(checkTime);
            attendance.setCheckInLocation(location);
            
            // 判断是否迟到
            if (checkTime.isAfter(STANDARD_CHECK_IN_TIME.plusMinutes(LATE_TOLERANCE_MINUTES))) {
                attendance.setIsLate(true);
                attendance.setLateMinutes((int) ChronoUnit.MINUTES.between(STANDARD_CHECK_IN_TIME, checkTime));
                attendance.setStatus("迟到");
            } else {
                attendance.setStatus("正常");
            }
        } else {
            // 更新考勤记录（下班打卡）
            attendance.setCheckOutTime(checkTime);
            attendance.setCheckOutLocation(location);
            
            // 计算工作时长
            if (attendance.getCheckInTime() != null) {
                long minutes = ChronoUnit.MINUTES.between(attendance.getCheckInTime(), checkTime);
                attendance.setWorkHours(minutes / 60.0);
                
                // 计算加班时长（超过标准下班时间）
                if (checkTime.isAfter(STANDARD_CHECK_OUT_TIME)) {
                    long overtimeMinutes = ChronoUnit.MINUTES.between(STANDARD_CHECK_OUT_TIME, checkTime);
                    attendance.setOvertimeHours(overtimeMinutes / 60.0);
                }
            }
            
            // 判断是否早退
            if (checkTime.isBefore(STANDARD_CHECK_OUT_TIME)) {
                attendance.setIsEarlyLeave(true);
                attendance.setEarlyLeaveMinutes((int) ChronoUnit.MINUTES.between(checkTime, STANDARD_CHECK_OUT_TIME));
                if ("正常".equals(attendance.getStatus())) {
                    attendance.setStatus("早退");
                }
            }
        }
        
        attendance = attendanceRepository.save(attendance);
        return convertToDTO(attendance);
    }
    
    /**
     * 创建考勤记录（管理员手动添加）
     */
    @Transactional
    public AttendanceDTO createAttendance(Attendance attendance) {
        Long employeeId = attendance.getEmployeeId();
        LocalDate attendanceDate = attendance.getAttendanceDate();

        // 验证员工是否存在
        employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("员工不存在，ID: " + employeeId));
        
        // 检查是否已存在该日期的考勤记录
        attendanceRepository.findByEmployeeIdAndAttendanceDate(
                employeeId,
                attendanceDate
        ).ifPresent(a -> {
            throw new RuntimeException("该员工在此日期已有考勤记录");
        });
        
        attendance = attendanceRepository.save(attendance);
        return convertToDTO(attendance);
    }
    
    /**
     * 更新考勤记录
     */
    @Transactional
    public AttendanceDTO updateAttendance(Long id, Attendance attendance) {
        Attendance existingAttendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("考勤记录不存在，ID: " + id));
        
        BeanUtils.copyProperties(attendance, existingAttendance, "id", "createTime");
        existingAttendance = attendanceRepository.save(existingAttendance);
        return convertToDTO(existingAttendance);
    }
    
    /**
     * 删除考勤记录
     */
    @Transactional
    public void deleteAttendance(Long id) {
        attendanceRepository.deleteById(id);
    }
    
    /**
     * 统计员工月度考勤数据
     */
    public AttendanceDTO getMonthlyStatistics(Long employeeId, String month) {
        LocalDate startDate = LocalDate.parse(month + "-01");
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        
        Long attendanceDays = attendanceRepository.countAttendanceDays(employeeId, startDate, endDate);
        Double overtimeHours = attendanceRepository.sumOvertimeHours(employeeId, startDate, endDate);
        Long lateDays = attendanceRepository.countLateDays(employeeId, startDate, endDate);
        
        AttendanceDTO dto = new AttendanceDTO();
        dto.setEmployeeId(employeeId);
        
        Employee employee = employeeRepository.findById(employeeId).orElse(null);
        if (employee != null) {
            dto.setEmployeeName(employee.getName());
            dto.setEmployeeNo(employee.getEmpNo());
        }
        
        dto.setRemark(String.format("出勤天数: %d, 加班小时: %.1f, 迟到次数: %d", 
                attendanceDays, overtimeHours, lateDays));
        
        return dto;
    }
    
    /**
     * 转换为DTO
     */
    private AttendanceDTO convertToDTO(Attendance attendance) {
        AttendanceDTO dto = new AttendanceDTO();
        BeanUtils.copyProperties(attendance, dto);
        
        // 加载员工信息
        employeeRepository.findById(attendance.getEmployeeId()).ifPresent(employee -> {
            dto.setEmployeeName(employee.getName());
            dto.setEmployeeNo(employee.getEmpNo());
            if (employee.getDeptId() != null) {
                dto.setDepartmentName(employee.getDeptId().toString());
            }
        });
        
        return dto;
    }
    
    /**
     * 获取当前用户的考勤记录（按月份）
     */
    public List<AttendanceDTO> getMyAttendance(String month, String authHeader) {
        // 从 JWT Token 中获取用户名
        String token = authHeader.replace("Bearer ", "");
        String username = jwtUtil.getUsernameFromToken(token);
        
        // 根据用户名查找用户
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("用户不存在: " + username));
        
        // 检查用户是否关联了员工
        if (user.getEmployeeId() == null) {
            throw new RuntimeException("该用户未关联员工信息");
        }
        
        // 根据员工ID查找员工
        Employee employee = employeeRepository.findById(user.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("未找到对应的员工信息"));
        
        // 解析月份，获取日期范围
        LocalDate startDate = LocalDate.parse(month + "-01");
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        
        // 查询该员工在该月份的考勤记录
        return attendanceRepository.findByEmployeeIdAndAttendanceDateBetween(
                employee.getId(), startDate, endDate)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * 当前用户打卡
     */
    @Transactional
    public AttendanceDTO clockInForCurrentUser(String location, String authHeader) {
        // 从 JWT Token 中获取用户名
        String token = authHeader.replace("Bearer ", "");
        String username = jwtUtil.getUsernameFromToken(token);
        
        // 根据用户名查找用户
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("用户不存在: " + username));
        
        // 检查用户是否关联了员工
        if (user.getEmployeeId() == null) {
            throw new RuntimeException("该用户未关联员工信息");
        }
        
        // 根据员工ID查找员工
        Employee employee = employeeRepository.findById(user.getEmployeeId())
                .orElseThrow(() -> new RuntimeException("未找到对应的员工信息"));
        
        // 使用当前时间打卡
        LocalTime currentTime = LocalTime.now();
        
        return checkIn(employee.getId(), currentTime, location);
    }
}
