package com.skillbridge.controller;

import com.skillbridge.dto.Dtos.WalletResponse;
import com.skillbridge.service.UserService;
import com.skillbridge.service.WalletService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;
    private final UserService userService;

    public WalletController(WalletService walletService, UserService userService) {
        this.walletService = walletService;
        this.userService = userService;
    }

    @GetMapping
    public WalletResponse wallet(Authentication auth) {
        return walletService.getWallet(userService.getByEmail(auth.getName()));
    }
}