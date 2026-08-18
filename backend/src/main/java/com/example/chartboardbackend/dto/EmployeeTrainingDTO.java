package com.example.chartboardbackend.dto;

import lombok.Data;

@Data
public class EmployeeTrainingDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeNo;
    private Long trainingId;
    private String trainingTitle;
    private String status;
    private Double score;
    private String result;
    private String feedback;
    private String remark;
}

