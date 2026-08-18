package com.example.chartboardbackend.aspect;

import com.example.chartboardbackend.annotation.OperationLogger;
import com.example.chartboardbackend.entity.OperationLog;
import com.example.chartboardbackend.repository.OperationLogRepository;
import com.example.chartboardbackend.util.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.lang.reflect.Method;
import java.time.LocalDateTime;

/**
 * 操作日志切面
 */
@Aspect
@Component
@Slf4j
@RequiredArgsConstructor
public class OperationLogAspect {

    private final OperationLogRepository operationLogRepository;
    private final JwtUtil jwtUtil;
    private final ObjectMapper objectMapper;

    @Pointcut("@annotation(com.example.chartboardbackend.annotation.OperationLogger)")
    public void logPointcut() {
    }

    @Around("logPointcut()")
    public Object around(ProceedingJoinPoint point) throws Throwable {
        long startTime = System.currentTimeMillis();
        
        OperationLog operationLog = new OperationLog();
        
        try {
            // 获取请求信息
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                
                // 获取用户名
                String authHeader = request.getHeader("Authorization");
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    try {
                        String token = authHeader.substring(7);
                        String username = jwtUtil.getUsernameFromToken(token);
                        operationLog.setUsername(username);
                    } catch (Exception e) {
                        operationLog.setUsername("匿名用户");
                    }
                } else {
                    operationLog.setUsername("匿名用户");
                }
                
                // 获取IP地址
                operationLog.setIp(getIpAddress(request));
            }
            
            // 获取注解信息
            MethodSignature signature = (MethodSignature) point.getSignature();
            Method method = signature.getMethod();
            OperationLogger annotation = method.getAnnotation(OperationLogger.class);
            
            if (annotation != null) {
                operationLog.setOperation(annotation.value());
            }
            
            // 获取方法信息
            String className = point.getTarget().getClass().getName();
            String methodName = signature.getName();
            operationLog.setMethod(className + "." + methodName);
            
            // 获取参数
            Object[] args = point.getArgs();
            try {
                operationLog.setParams(objectMapper.writeValueAsString(args));
            } catch (Exception e) {
                operationLog.setParams("参数序列化失败");
            }
            
            // 执行方法
            Object result = point.proceed();
            
            // 记录成功
            operationLog.setStatus("成功");
            operationLog.setExecutionTime(System.currentTimeMillis() - startTime);
            
            // 异步保存日志
            saveLog(operationLog);
            
            return result;
            
        } catch (Exception e) {
            // 记录失败
            operationLog.setStatus("失败");
            operationLog.setErrorMsg(e.getMessage());
            operationLog.setExecutionTime(System.currentTimeMillis() - startTime);
            
            // 异步保存日志
            saveLog(operationLog);
            
            throw e;
        }
    }

    /**
     * 异步保存日志
     */
    private void saveLog(OperationLog operationLog) {
        try {
            operationLogRepository.save(operationLog);
        } catch (Exception e) {
            log.error("保存操作日志失败", e);
        }
    }

    /**
     * 获取IP地址
     */
    private String getIpAddress(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
}
