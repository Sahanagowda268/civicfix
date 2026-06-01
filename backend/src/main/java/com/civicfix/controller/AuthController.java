package com.civicfix.controller;

import com.civicfix.entity.Role;
import com.civicfix.entity.User;
import com.civicfix.repository.RoleRepository;
import com.civicfix.repository.UserRepository;
import com.civicfix.security.JwtUtils;
import com.civicfix.security.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    com.civicfix.service.NotificationService notificationService;

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        System.out.println("SIGNIN_ATTEMPT: " + username);
        try {
            String rawPassword = loginRequest.get("password");
            com.civicfix.entity.User dbUser = userRepository.findByUsernameOrEmail(username, username).orElse(null);
            if (dbUser != null) {
                System.out.println("RAW_PASSWORD_RECEIVED: " + rawPassword);
                System.out.println("STORED_HASH_FROM_DB: " + dbUser.getPassword());
                boolean matchesResult = encoder.matches(rawPassword, dbUser.getPassword());
                System.out.println("PASSWORD_MATCH_RESULT: " + matchesResult);
                System.out.println("ENCODER_CLASS: " + encoder.getClass().getName());
            } else {
                System.out.println("DEBUG_USER_NOT_FOUND_IN_DB: " + username);
            }

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, loginRequest.get("password")));

            System.out.println("AUTHENTICATION_SUCCESS: " + username);
            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            List<String> roles = userDetails.getAuthorities().stream()
                    .map(item -> item.getAuthority())
                    .collect(Collectors.toList());

            System.out.println("USER_ROLES_FETCHED: " + roles);

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwt);
            response.put("id", userDetails.getId());
            response.put("username", userDetails.getUsername());
            response.put("email", userDetails.getEmail());
            response.put("roles", roles);

            System.out.println("SIGNIN_RESPONSE_DATA: " + response);
            
            userRepository.findByUsername(userDetails.getUsername()).ifPresent(user -> {
                try {
                    notificationService.sendLoginAlert(user);
                } catch (Exception ex) {
                    System.err.println("Failed to send login alert: " + ex.getMessage());
                }
            });
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("SIGNIN_FAILURE: " + username + " - REASON: " + e.getMessage());
            return ResponseEntity.status(401).body(Map.of("message", "Identity Verification Failed: " + e.getMessage()));
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, Object> signUpRequest) {
        try {
            String username = (String) signUpRequest.get("username");
            String email = (String) signUpRequest.get("email");
            String password = (String) signUpRequest.get("password");

            if (username == null || email == null || password == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Error: Missing required fields!"));
            }

            if (userRepository.existsByUsername(username)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Error: Username is already taken!"));
            }

            if (userRepository.existsByEmail(email)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Error: Email is already in use!"));
            }

            User user = User.builder()
                    .username(username)
                    .email(email)
                    .password(encoder.encode(password))
                    .roles(new HashSet<>())
                    .build();

            // Handle role (from frontend 'role') or roles (standard)
            Object rolesObj = signUpRequest.get("role");
            if (rolesObj == null) rolesObj = signUpRequest.get("roles");
            
            Set<Role> roles = new HashSet<>();
            if (rolesObj instanceof List) {
                List<String> strRoles = (List<String>) rolesObj;
                strRoles.forEach(role -> {
                    switch (role.toLowerCase()) {
                        case "admin":
                            roles.add(roleRepository.findByName("ROLE_ADMIN")
                                    .orElseThrow(() -> new RuntimeException("Error: Admin Role not found.")));
                            break;
                        case "worker":
                            roles.add(roleRepository.findByName("ROLE_WORKER")
                                    .orElseThrow(() -> new RuntimeException("Error: Worker Role not found.")));
                            break;
                        default:
                            roles.add(roleRepository.findByName("ROLE_CITIZEN")
                                    .orElseThrow(() -> new RuntimeException("Error: Citizen Role not found.")));
                    }
                });
            } else {
                roles.add(roleRepository.findByName("ROLE_CITIZEN")
                        .orElseThrow(() -> new RuntimeException("Error: Default Citizen Role not found.")));
            }

            user.setRoles(roles);
            userRepository.save(user);

            // Auto-login after signup
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, password));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
            List<String> userRoles = userDetails.getAuthorities().stream()
                    .map(item -> item.getAuthority())
                    .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwt);
            response.put("id", userDetails.getId());
            response.put("username", userDetails.getUsername());
            response.put("email", userDetails.getEmail());
            response.put("roles", userRoles);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: " + e.getMessage()));
        }
    }
}
