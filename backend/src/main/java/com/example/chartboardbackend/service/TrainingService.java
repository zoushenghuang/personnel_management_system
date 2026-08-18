package com.example.chartboardbackend.service;

import com.example.chartboardbackend.dto.EmployeeTrainingDTO;
import com.example.chartboardbackend.dto.TrainingDTO;
import com.example.chartboardbackend.entity.Employee;
import com.example.chartboardbackend.entity.EmployeeTraining;
import com.example.chartboardbackend.entity.Training;
import com.example.chartboardbackend.entity.User;
import com.example.chartboardbackend.repository.EmployeeRepository;
import com.example.chartboardbackend.repository.EmployeeTrainingRepository;
import com.example.chartboardbackend.repository.TrainingRepository;
import com.example.chartboardbackend.repository.UserRepository;
import com.example.chartboardbackend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TrainingService {

    private final TrainingRepository trainingRepository;
    private final EmployeeTrainingRepository employeeTrainingRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    // ==================== 培训项目 ====================

    public List<TrainingDTO> getAllTrainings() {
        return trainingRepository.findAll().stream()
                .map(this::toTrainingDTOWithStats)
                .collect(Collectors.toList());
    }

    public TrainingDTO getTrainingById(Long id) {
        Training training = trainingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("培训不存在，ID: " + id));
        return toTrainingDTOWithStats(training);
    }

    @Transactional
    public TrainingDTO createTraining(Training training) {
        if (training.getStatus() == null) {
            training.setStatus("PLANNED");
        }
        Training saved = trainingRepository.save(training);
        return toTrainingDTOWithStats(saved);
    }

    @Transactional
    public TrainingDTO updateTraining(Long id, Training training) {
        Training existing = trainingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("培训不存在，ID: " + id));

        BeanUtils.copyProperties(training, existing, "id", "createTime");
        Training updated = trainingRepository.save(existing);
        return toTrainingDTOWithStats(updated);
    }

    @Transactional
    public void deleteTraining(Long id) {
        trainingRepository.deleteById(id);
    }

    // ==================== 员工培训记录 ====================

    public List<EmployeeTrainingDTO> getEmployeesByTraining(Long trainingId) {
        return employeeTrainingRepository.findByTrainingId(trainingId).stream()
                .map(this::toEmployeeTrainingDTO)
                .collect(Collectors.toList());
    }

    public List<EmployeeTrainingDTO> getTrainingsByEmployee(Long employeeId) {
        return employeeTrainingRepository.findByEmployeeId(employeeId).stream()
                .map(this::toEmployeeTrainingDTO)
                .collect(Collectors.toList());
    }

    /**
     * 管理员为员工报名培训
     */
    @Transactional
    public EmployeeTrainingDTO registerEmployeeToTraining(Long employeeId, Long trainingId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("员工不存在，ID: " + employeeId));
        Training training = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new RuntimeException("培训不存在，ID: " + trainingId));

        // 已存在记录则直接返回
        EmployeeTraining existing = employeeTrainingRepository
                .findByEmployeeIdAndTrainingId(employeeId, trainingId)
                .orElse(null);
        if (existing != null) {
            return toEmployeeTrainingDTO(existing);
        }

        EmployeeTraining record = new EmployeeTraining();
        record.setEmployeeId(employeeId);
        record.setTrainingId(trainingId);
        record.setStatus("REGISTERED");

        EmployeeTraining saved = employeeTrainingRepository.save(record);
        return toEmployeeTrainingDTO(saved);
    }

    /**
     * 员工学习完成后更新状态和反馈
     */
    @Transactional
    public EmployeeTrainingDTO completeTraining(Long employeeId, Long trainingId, Double score, String feedback) {
        EmployeeTraining record = employeeTrainingRepository
                .findByEmployeeIdAndTrainingId(employeeId, trainingId)
                .orElseThrow(() -> new RuntimeException("培训报名记录不存在"));

        record.setStatus("COMPLETED");
        record.setScore(score != null ? BigDecimal.valueOf(score) : null);
        record.setResult(score != null && score >= 60 ? "PASS" : "FAIL");
        record.setFeedback(feedback);

        EmployeeTraining saved = employeeTrainingRepository.save(record);
        return toEmployeeTrainingDTO(saved);
    }

    /**
     * 更新培训状态（计划中 -> 进行中 -> 已完成 / 已取消）
     */
    @Transactional
    public TrainingDTO updateTrainingStatus(Long id, String status) {
        Training training = trainingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("培训不存在，ID: " + id));
        training.setStatus(status);
        if ("ONGOING".equals(status) && training.getStartDate() == null) {
            training.setStartDate(LocalDateTime.now());
        }
        if ("COMPLETED".equals(status) && training.getEndDate() == null) {
            training.setEndDate(LocalDateTime.now());
        }
        Training updated = trainingRepository.save(training);
        return toTrainingDTOWithStats(updated);
    }

    /**
     * 获取当前用户的培训记录
     */
    public List<EmployeeTrainingDTO> getMyTrainings(String authHeader) {
        // 从Token中获取用户名
        String token = authHeader.substring(7);
        String username = jwtUtil.getUsernameFromToken(token);
        
        // 查询用户
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("用户不存在"));
        
        if (user.getEmployeeId() == null) {
            throw new RuntimeException("该用户未关联员工信息");
        }
        
        // 查询该员工的培训记录
        return employeeTrainingRepository.findByEmployeeId(user.getEmployeeId()).stream()
                .map(this::toEmployeeTrainingDTO)
                .collect(Collectors.toList());
    }

    /**
     * 管理员为培训批量分配员工
     */
    @Transactional
    public List<EmployeeTrainingDTO> assignEmployeesToTraining(Long trainingId, List<Long> employeeIds) {
        Training training = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new RuntimeException("培训不存在，ID: " + trainingId));
        
        List<EmployeeTrainingDTO> result = new ArrayList<>();
        
        for (Long employeeId : employeeIds) {
            Employee employee = employeeRepository.findById(employeeId)
                    .orElseThrow(() -> new RuntimeException("员工不存在，ID: " + employeeId));
            
            // 检查是否已经分配过
            EmployeeTraining existing = employeeTrainingRepository
                    .findByEmployeeIdAndTrainingId(employeeId, trainingId)
                    .orElse(null);
            
            if (existing == null) {
                // 创建新的培训记录
                EmployeeTraining record = new EmployeeTraining();
                record.setEmployeeId(employeeId);
                record.setTrainingId(trainingId);
                record.setStatus("REGISTERED");
                
                EmployeeTraining saved = employeeTrainingRepository.save(record);
                result.add(toEmployeeTrainingDTO(saved));
            } else {
                result.add(toEmployeeTrainingDTO(existing));
            }
        }
        
        return result;
    }

    // ==================== DTO 转换 ====================

    private TrainingDTO toTrainingDTOWithStats(Training training) {
        TrainingDTO dto = new TrainingDTO();
        BeanUtils.copyProperties(training, dto);

        List<EmployeeTraining> allRecords = employeeTrainingRepository.findByTrainingId(training.getId());
        long registered = allRecords.stream().filter(r -> !"COMPLETED".equals(r.getStatus())).count();
        long completed = allRecords.stream().filter(r -> "COMPLETED".equals(r.getStatus())).count();

        dto.setRegisteredCount(registered);
        dto.setCompletedCount(completed);
        return dto;
    }

    private EmployeeTrainingDTO toEmployeeTrainingDTO(EmployeeTraining record) {
        EmployeeTrainingDTO dto = new EmployeeTrainingDTO();
        BeanUtils.copyProperties(record, dto);

        employeeRepository.findById(record.getEmployeeId()).ifPresent(emp -> {
            dto.setEmployeeName(emp.getName());
            dto.setEmployeeNo(emp.getEmpNo());
        });

        trainingRepository.findById(record.getTrainingId()).ifPresent(training -> {
            dto.setTrainingTitle(training.getTitle());
        });

        return dto;
    }
}

