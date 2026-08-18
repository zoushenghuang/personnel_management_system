package com.example.chartboardbackend.repository;

import com.example.chartboardbackend.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    
    // 根据员工ID和日期查询考勤记录
    Optional<Attendance> findByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate attendanceDate);
    
    // 根据员工ID查询考勤记录
    List<Attendance> findByEmployeeId(Long employeeId);
    
    // 根据员工ID和日期范围查询考勤记录
    List<Attendance> findByEmployeeIdAndAttendanceDateBetween(Long employeeId, LocalDate startDate, LocalDate endDate);
    
    // 根据日期范围查询考勤记录
    List<Attendance> findByAttendanceDateBetween(LocalDate startDate, LocalDate endDate);
    
    // 根据状态查询考勤记录
    List<Attendance> findByStatus(String status);
    
    // 统计员工在指定月份的出勤天数
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.employeeId = :employeeId " +
           "AND a.attendanceDate BETWEEN :startDate AND :endDate " +
           "AND a.status IN ('正常', '迟到', '早退')")
    Long countAttendanceDays(@Param("employeeId") Long employeeId, 
                             @Param("startDate") LocalDate startDate, 
                             @Param("endDate") LocalDate endDate);
    
    // 统计员工在指定月份的加班小时数
    @Query("SELECT COALESCE(SUM(a.overtimeHours), 0) FROM Attendance a " +
           "WHERE a.employeeId = :employeeId " +
           "AND a.attendanceDate BETWEEN :startDate AND :endDate")
    Double sumOvertimeHours(@Param("employeeId") Long employeeId, 
                           @Param("startDate") LocalDate startDate, 
                           @Param("endDate") LocalDate endDate);
    
    // 统计员工迟到次数
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.employeeId = :employeeId " +
           "AND a.attendanceDate BETWEEN :startDate AND :endDate AND a.isLate = true")
    Long countLateDays(@Param("employeeId") Long employeeId, 
                      @Param("startDate") LocalDate startDate, 
                      @Param("endDate") LocalDate endDate);
    
    // 根据日期范围查询考勤记录（用于Dashboard统计）
    @Query("SELECT a FROM Attendance a WHERE a.attendanceDate BETWEEN :startDate AND :endDate")
    List<Attendance> findByDateRange(@Param("startDate") LocalDate startDate, 
                                     @Param("endDate") LocalDate endDate);
    
    // 统计指定日期的考勤人数
    Long countByAttendanceDate(LocalDate attendanceDate);
}
