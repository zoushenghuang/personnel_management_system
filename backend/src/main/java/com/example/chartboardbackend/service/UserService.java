package com.example.chartboardbackend.service;

import com.example.chartboardbackend.entity.User;
import com.example.chartboardbackend.repository.UserRepository;
import com.example.chartboardbackend.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {
    
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JdbcTemplate jdbcTemplate;
    
    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        // 为每个用户填充角色信息
        users.forEach(user -> {
            String roleCode = userRepository.findRoleCodeByUsername(user.getUsername());
            user.setRole(roleCode);
        });
        return users;
    }
    
    public Optional<User> getUserById(Long id) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String roleCode = userRepository.findRoleCodeByUsername(user.getUsername());
            user.setRole(roleCode);
        }
        return userOpt;
    }
    
    public Optional<User> getUserByUsername(String username) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // 加载用户角色
            String roleCode = userRepository.findRoleCodeByUsername(username);
            user.setRole(roleCode);
        }
        return userOpt;
    }
    
    @Transactional
    public User saveUser(User user) {
        String roleCode = user.getRole(); // 保存传入的角色
        User savedUser = userRepository.save(user);
        
        // 如果有角色信息，更新用户角色关联
        if (roleCode != null && !roleCode.isEmpty()) {
            // 先删除旧的角色关联
            jdbcTemplate.update("DELETE FROM sys_user_role WHERE user_id = ?", savedUser.getId());
            
            // 查找角色ID
            Long roleId = roleRepository.findByRoleCode(roleCode)
                    .map(role -> role.getId())
                    .orElse(null);
            
            if (roleId != null) {
                // 插入新的角色关联
                jdbcTemplate.update("INSERT INTO sys_user_role (user_id, role_id) VALUES (?, ?)", 
                        savedUser.getId(), roleId);
            }
        }
        
        // 重新加载角色信息
        savedUser.setRole(roleCode);
        return savedUser;
    }
    
    @Transactional
    public void deleteUser(Long id) {
        // 先删除用户角色关联
        jdbcTemplate.update("DELETE FROM sys_user_role WHERE user_id = ?", id);
        // 再删除用户
        userRepository.deleteById(id);
    }
}
