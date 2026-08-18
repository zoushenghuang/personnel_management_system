package com.example.chartboardbackend.controller;

import com.example.chartboardbackend.annotation.OperationLogger;
import com.example.chartboardbackend.dto.ApiResponse;
import com.example.chartboardbackend.dto.SalaryDTO;
import com.example.chartboardbackend.entity.Salary;
import com.example.chartboardbackend.service.SalaryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/salaries")
@RequiredArgsConstructor
@Tag(name = "薪资管理", description = "薪资信息管理接口")
public class SalaryController {
    
    private final SalaryService salaryService;
    
    @GetMapping
    @Operation(summary = "获取所有薪资记录", description = "获取所有薪资记录列表")
    public ResponseEntity<ApiResponse<List<SalaryDTO>>> getAllSalaries() {
        List<SalaryDTO> salaries = salaryService.getAllSalaries();
        return ResponseEntity.ok(ApiResponse.success(salaries));
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "根据ID获取薪资记录", description = "根据薪资ID获取薪资详细信息")
    public ResponseEntity<ApiResponse<SalaryDTO>> getSalaryById(@PathVariable Long id) {
        SalaryDTO salary = salaryService.getSalaryById(id);
        return ResponseEntity.ok(ApiResponse.success(salary));
    }
    
    @GetMapping("/employee/{employeeId}")
    @Operation(summary = "根据员工ID获取薪资记录", description = "获取指定员工的所有薪资记录")
    public ResponseEntity<ApiResponse<List<SalaryDTO>>> getSalariesByEmployee(@PathVariable Long employeeId) {
        List<SalaryDTO> salaries = salaryService.getSalariesByEmployee(employeeId);
        return ResponseEntity.ok(ApiResponse.success(salaries));
    }
    
    @GetMapping("/month/{salaryMonth}")
    @Operation(summary = "根据月份获取薪资记录", description = "获取指定月份的所有薪资记录")
    public ResponseEntity<ApiResponse<List<SalaryDTO>>> getSalariesByMonth(@PathVariable String salaryMonth) {
        List<SalaryDTO> salaries = salaryService.getSalariesByMonth(salaryMonth);
        return ResponseEntity.ok(ApiResponse.success(salaries));
    }
    
    @GetMapping("/month/{salaryMonth}/status/{status}")
    @Operation(summary = "根据月份和状态获取薪资记录", description = "获取指定月份和状态的薪资记录")
    public ResponseEntity<ApiResponse<List<SalaryDTO>>> getSalariesByMonthAndStatus(
            @PathVariable String salaryMonth,
            @PathVariable String status) {
        List<SalaryDTO> salaries = salaryService.getSalariesByMonthAndStatus(salaryMonth, status);
        return ResponseEntity.ok(ApiResponse.success(salaries));
    }
    
    @PostMapping("/generate")
    @Operation(summary = "自动生成月度薪资", description = "基于考勤数据自动生成员工月度薪资")
    @OperationLogger(value = "生成月度薪资", type = "新增")
    public ResponseEntity<ApiResponse<SalaryDTO>> generateMonthlySalary(
            @RequestParam Long employeeId,
            @RequestParam String salaryMonth) {
        SalaryDTO salary = salaryService.generateMonthlySalary(employeeId, salaryMonth);
        return ResponseEntity.ok(ApiResponse.success("薪资生成成功", salary));
    }
    
    @PostMapping
    @Operation(summary = "创建薪资记录", description = "手动创建薪资记录")
    @OperationLogger(value = "创建薪资记录", type = "新增")
    public ResponseEntity<ApiResponse<SalaryDTO>> createSalary(@RequestBody Salary salary) {
        SalaryDTO createdSalary = salaryService.createSalary(salary);
        return ResponseEntity.ok(ApiResponse.success("薪资记录创建成功", createdSalary));
    }
    
    @PutMapping("/{id}")
    @Operation(summary = "更新薪资记录", description = "更新薪资记录信息")
    @OperationLogger(value = "更新薪资记录", type = "修改")
    public ResponseEntity<ApiResponse<SalaryDTO>> updateSalary(
            @PathVariable Long id,
            @RequestBody Salary salary) {
        SalaryDTO updatedSalary = salaryService.updateSalary(id, salary);
        return ResponseEntity.ok(ApiResponse.success("薪资记录更新成功", updatedSalary));
    }
    
    @PutMapping("/{id}/confirm")
    @Operation(summary = "确认薪资", description = "确认薪资记录")
    @OperationLogger(value = "确认薪资", type = "修改")
    public ResponseEntity<ApiResponse<SalaryDTO>> confirmSalary(@PathVariable Long id) {
        SalaryDTO salary = salaryService.confirmSalary(id);
        return ResponseEntity.ok(ApiResponse.success("薪资确认成功", salary));
    }
    
    @PutMapping("/{id}/pay")
    @Operation(summary = "发放薪资", description = "发放薪资")
    @OperationLogger(value = "发放薪资", type = "修改")
    public ResponseEntity<ApiResponse<SalaryDTO>> paySalary(@PathVariable Long id) {
        SalaryDTO salary = salaryService.paySalary(id);
        return ResponseEntity.ok(ApiResponse.success("薪资发放成功", salary));
    }
    
    @DeleteMapping("/{id}")
    @Operation(summary = "删除薪资记录", description = "删除薪资记录")
    @OperationLogger(value = "删除薪资记录", type = "删除")
    public ResponseEntity<ApiResponse<Void>> deleteSalary(@PathVariable Long id) {
        salaryService.deleteSalary(id);
        return ResponseEntity.ok(ApiResponse.success("薪资记录删除成功", null));
    }
    
    @GetMapping("/statistics/monthly")
    @Operation(summary = "月度薪资统计", description = "统计月度薪资数据")
    public ResponseEntity<ApiResponse<SalaryDTO>> getMonthlyStatistics(@RequestParam String salaryMonth) {
        SalaryDTO statistics = salaryService.getMonthlyStatistics(salaryMonth);
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }
    
    @GetMapping("/my")
    @Operation(summary = "获取当前用户的薪资记录", description = "根据月份获取当前登录用户的薪资记录")
    public ResponseEntity<ApiResponse<List<SalaryDTO>>> getMySalaries(
            @RequestParam String month,
            @RequestHeader("Authorization") String authHeader) {
        List<SalaryDTO> salaries = salaryService.getMySalaries(month, authHeader);
        return ResponseEntity.ok(ApiResponse.success(salaries));
    }
}
