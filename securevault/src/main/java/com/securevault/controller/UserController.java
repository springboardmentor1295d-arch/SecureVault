package com.securevault.controller;

import com.securevault.dto.LoginRequest;
import com.securevault.dto.RegisterRequest;
import com.securevault.entity.User;
import com.securevault.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/auth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public String registerUser(
            @Valid @RequestBody RegisterRequest request) {

        return userService.registerUser(request);
    }

    @PostMapping("/login")
    public String loginUser(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {

        String ipAddress = getClientIp(httpRequest);

        String deviceInfo = httpRequest.getHeader("User-Agent");

        return userService
                .login(request, ipAddress, deviceInfo)
                .getToken();
            }

    private String getClientIp(HttpServletRequest request) {

        String ip = request.getHeader("X-Forwarded-For");

        if (ip == null || ip.isBlank()) {
            ip = request.getRemoteAddr();
        }

        return ip;
    }

    @GetMapping("/profile/{userId}")
    public User getUserProfile(
            @PathVariable Integer userId) {

        return userService.getUserProfile(userId);
    }

    @GetMapping("/test")
    public String test() {
        return "API Working";
    }

    @PostMapping("/logout/{userId}")
public String logout(
        @PathVariable Integer userId,
        HttpServletRequest httpRequest) {

    String ipAddress = getClientIp(httpRequest);
    String deviceInfo = httpRequest.getHeader("User-Agent");

    userService.logout(
            userId,
            ipAddress,
            deviceInfo
    );

    return "Logout successful";
}
}