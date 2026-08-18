package com.example.chartboardbackend.controller;

import com.example.chartboardbackend.annotation.OperationLogger;
import com.example.chartboardbackend.dto.ApiResponse;
import com.example.chartboardbackend.dto.EmployeeTrainingDTO;
import com.example.chartboardbackend.dto.TrainingDTO;
import com.example.chartboardbackend.entity.Training;
import com.example.chartboardbackend.service.TrainingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trainings")
@Tag(name = "培训管理", description = "培训项目与员工培训记录接口")
public class TrainingController {

    @Autowired
    private TrainingService trainingService;

    // 培训项目 CRUD

    @GetMapping
    @Operation(summary = "获取所有培训项目")
    public ResponseEntity<ApiResponse<List<TrainingDTO>>> getAllTrainings() {
        List<TrainingDTO> list = trainingService.getAllTrainings();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "根据ID获取培训详情")
    public ResponseEntity<ApiResponse<TrainingDTO>> getTrainingById(@PathVariable Long id) {
        TrainingDTO dto = trainingService.getTrainingById(id);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @PostMapping
    @Operation(summary = "创建培训项目")
    @OperationLogger(value = "创建培训项目", type = "新增")
    public ResponseEntity<ApiResponse<TrainingDTO>> createTraining(@RequestBody Training training) {
        TrainingDTO dto = trainingService.createTraining(training);
        return ResponseEntity.ok(ApiResponse.success("培训创建成功", dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "更新培训项目")
    @OperationLogger(value = "更新培训项目", type = "修改")
    public ResponseEntity<ApiResponse<TrainingDTO>> updateTraining(
            @PathVariable Long id,
            @RequestBody Training training) {
        TrainingDTO dto = trainingService.updateTraining(id, training);
        return ResponseEntity.ok(ApiResponse.success("培训更新成功", dto));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "更新培训状态")
    @OperationLogger(value = "更新培训状态", type = "修改")
    public ResponseEntity<ApiResponse<TrainingDTO>> updateTrainingStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        TrainingDTO dto = trainingService.updateTrainingStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("培训状态更新成功", dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "删除培训项目")
    @OperationLogger(value = "删除培训项目", type = "删除")
    public ResponseEntity<ApiResponse<Void>> deleteTraining(@PathVariable Long id) {
        trainingService.deleteTraining(id);
        return ResponseEntity.ok(ApiResponse.success("培训删除成功", null));
    }

    // 员工培训记录

    @GetMapping("/{trainingId}/employees")
    @Operation(summary = "查看某培训的参与员工列表")
    public ResponseEntity<ApiResponse<List<EmployeeTrainingDTO>>> getEmployeesByTraining(
            @PathVariable Long trainingId) {
        List<EmployeeTrainingDTO> list = trainingService.getEmployeesByTraining(trainingId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/employee/{employeeId}")
    @Operation(summary = "查看员工培训记录")
    public ResponseEntity<ApiResponse<List<EmployeeTrainingDTO>>> getTrainingsByEmployee(
            @PathVariable Long employeeId) {
        List<EmployeeTrainingDTO> list = trainingService.getTrainingsByEmployee(employeeId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PostMapping("/{trainingId}/register")
    @Operation(summary = "为员工报名培训")
    @OperationLogger(value = "员工报名培训", type = "新增")
    public ResponseEntity<ApiResponse<EmployeeTrainingDTO>> registerEmployeeToTraining(
            @PathVariable Long trainingId,
            @RequestParam Long employeeId) {
        EmployeeTrainingDTO dto = trainingService.registerEmployeeToTraining(employeeId, trainingId);
        return ResponseEntity.ok(ApiResponse.success("报名成功", dto));
    }

    @PostMapping("/{trainingId}/complete")
    @Operation(summary = "员工完成培训并提交反馈")
    @OperationLogger(value = "完成培训并提交反馈", type = "修改")
    public ResponseEntity<ApiResponse<EmployeeTrainingDTO>> completeTraining(
            @PathVariable Long trainingId,
            @RequestParam Long employeeId,
            @RequestParam(required = false) Double score,
            @RequestParam(required = false) String feedback) {
        EmployeeTrainingDTO dto = trainingService.completeTraining(employeeId, trainingId, score, feedback);
        return ResponseEntity.ok(ApiResponse.success("培训完成已记录", dto));
    }
    
    @GetMapping("/my")
    @Operation(summary = "获取当前用户的培训记录", description = "获取当前登录用户参与的所有培训")
    public ResponseEntity<ApiResponse<List<EmployeeTrainingDTO>>> getMyTrainings(
            @RequestHeader("Authorization") String authHeader) {
        List<EmployeeTrainingDTO> trainings = trainingService.getMyTrainings(authHeader);
        return ResponseEntity.ok(ApiResponse.success(trainings));
    }
    
    @PostMapping("/{trainingId}/assign-employees")
    @Operation(summary = "为培训分配员工", description = "管理员批量为培训分配参与员工")
    @OperationLogger(value = "为培训分配员工", type = "新增")
    public ResponseEntity<ApiResponse<List<EmployeeTrainingDTO>>> assignEmployeesToTraining(
            @PathVariable Long trainingId,
            @RequestBody List<Long> employeeIds) {
        List<EmployeeTrainingDTO> result = trainingService.assignEmployeesToTraining(trainingId, employeeIds);
        return ResponseEntity.ok(ApiResponse.success("分配成功", result));
    }
}
