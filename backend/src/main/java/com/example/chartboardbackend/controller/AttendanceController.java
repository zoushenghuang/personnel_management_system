package com.example.chartboardbackend.controller;

import com.example.chartboardbackend.annotation.OperationLogger;
import com.example.chartboardbackend.dto.ApiResponse;
import com.example.chartboardbackend.dto.AttendanceDTO;
import com.example.chartboardbackend.entity.Attendance;
import com.example.chartboardbackend.service.AttendanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/attendances")
@RequiredArgsConstructor
@Tag(name = "考勤管理", description = "考勤信息管理接口")
public class AttendanceController {
    
    private final AttendanceService attendanceService;
    
    @GetMapping
    @Operation(summary = "获取所有考勤记录", description = "获取所有考勤记录列表")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getAllAttendances() {
        List<AttendanceDTO> attendances = attendanceService.getAllAttendances();
        return ResponseEntity.ok(ApiResponse.success(attendances));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "根据ID获取考勤记录", description = "根据考勤ID获取考勤详细信息")
    public ResponseEntity<ApiResponse<AttendanceDTO>> getAttendanceById(@PathVariable Long id) {
        AttendanceDTO attendance = attendanceService.getAttendanceById(id);
        return ResponseEntity.ok(ApiResponse.success(attendance));
    }
    
    @GetMapping("/employee/{employeeId}")
    @Operation(summary = "根据员工ID和日期范围查询考勤", description = "查询指定员工在指定日期范围内的考勤记录")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getAttendancesByEmployeeAndDateRange(
            @PathVariable Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<AttendanceDTO> attendances = attendanceService.getAttendancesByEmployeeAndDateRange(
                employeeId, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(attendances));
    }
    
    @GetMapping("/date-range")
    @Operation(summary = "根据日期范围查询考勤", description = "查询指定日期范围内的所有考勤记录")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getAttendancesByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<AttendanceDTO> attendances = attendanceService.getAttendancesByDateRange(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(attendances));
    }
    
    @PostMapping("/check-in")
    @Operation(summary = "打卡", description = "员工打卡（上班或下班）")
    @OperationLogger("员工打卡")
    public ResponseEntity<ApiResponse<AttendanceDTO>> checkIn(
            @RequestParam Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime checkTime,
            @RequestParam(required = false) String location) {
        AttendanceDTO attendance = attendanceService.checkIn(employeeId, checkTime, location);
        return ResponseEntity.ok(ApiResponse.success("打卡成功", attendance));
    }
    
    @PostMapping
    @Operation(summary = "创建考勤记录", description = "管理员手动创建考勤记录")
    @OperationLogger("创建考勤记录")
    public ResponseEntity<ApiResponse<AttendanceDTO>> createAttendance(@RequestBody Attendance attendance) {
        AttendanceDTO createdAttendance = attendanceService.createAttendance(attendance);
        return ResponseEntity.ok(ApiResponse.success("考勤记录创建成功", createdAttendance));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "更新考勤记录", description = "更新考勤记录信息")
    @OperationLogger("更新考勤记录")
    public ResponseEntity<ApiResponse<AttendanceDTO>> updateAttendance(
            @PathVariable Long id,
            @RequestBody Attendance attendance) {
        AttendanceDTO updatedAttendance = attendanceService.updateAttendance(id, attendance);
        return ResponseEntity.ok(ApiResponse.success("考勤记录更新成功", updatedAttendance));
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "删除考勤记录", description = "删除考勤记录")
    @OperationLogger("删除考勤记录")
    public ResponseEntity<ApiResponse<Void>> deleteAttendance(@PathVariable Long id) {
        attendanceService.deleteAttendance(id);
        return ResponseEntity.ok(ApiResponse.success("考勤记录删除成功", null));
    }
    
    @GetMapping("/statistics/monthly")
    @Operation(summary = "月度考勤统计", description = "统计员工月度考勤数据")
    public ResponseEntity<ApiResponse<AttendanceDTO>> getMonthlyStatistics(
            @RequestParam Long employeeId,
            @RequestParam String month) {
        AttendanceDTO statistics = attendanceService.getMonthlyStatistics(employeeId, month);
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }
    
    @GetMapping("/my")
    @Operation(summary = "获取当前用户的考勤记录", description = "根据月份获取当前登录用户的考勤记录")
    public ResponseEntity<ApiResponse<List<AttendanceDTO>>> getMyAttendance(
            @RequestParam String month,
            @RequestHeader("Authorization") String authHeader) {
        List<AttendanceDTO> attendances = attendanceService.getMyAttendance(month, authHeader);
        return ResponseEntity.ok(ApiResponse.success(attendances));
    }
    
    @PostMapping("/clock-in")
    @Operation(summary = "当前用户打卡", description = "当前登录用户打卡")
    @OperationLogger("当前用户打卡")
    public ResponseEntity<ApiResponse<AttendanceDTO>> clockInForCurrentUser(
            @RequestParam(required = false) String location,
            @RequestHeader("Authorization") String authHeader) {
        AttendanceDTO attendance = attendanceService.clockInForCurrentUser(location, authHeader);
        return ResponseEntity.ok(ApiResponse.success("打卡成功", attendance));
    }
}
