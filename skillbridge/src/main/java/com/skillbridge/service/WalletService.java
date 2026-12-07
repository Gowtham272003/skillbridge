package com.skillbridge.service;

import com.skillbridge.dto.Dtos.TransactionResponse;
import com.skillbridge.dto.Dtos.WalletResponse;
import com.skillbridge.entity.User;
import com.skillbridge.entity.WalletTransaction;
import com.skillbridge.exception.ApiException;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.repository.WalletTransactionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WalletService {

    private final UserRepository userRepository;
    private final WalletTransactionRepository transactionRepository;

    public WalletService(UserRepository userRepository, WalletTransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }

    /** Positive amount = earn, negative amount = spend. Every change is saved in the ledger. */
    @Transactional
    public void apply(User user, int amount, String description) {
        if (user.getCredits() + amount < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Insufficient credits");
        }
        user.setCredits(user.getCredits() + amount);
        userRepository.save(user);
        transactionRepository.save(new WalletTransaction(user, amount, description));
    }

    public WalletResponse getWallet(User user) {
        List<TransactionResponse> history = transactionRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(t -> new TransactionResponse(t.getId(), t.getAmount(), t.getDescription(), t.getCreatedAt()))
                .toList();
        return new WalletResponse(user.getCredits(), history);
    }
}