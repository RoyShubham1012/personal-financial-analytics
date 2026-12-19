package com.finance.finance_analytics.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.finance.finance_analytics.dto.TransactionRequest;
import com.finance.finance_analytics.dto.UpdateTransactionRequest;
import com.finance.finance_analytics.entity.Transaction;
import com.finance.finance_analytics.exception.TransactionErrorHandler;
import com.finance.finance_analytics.exception.TransactionErrorMessages;
import com.finance.finance_analytics.repository.TransactionRepository;

import jakarta.transaction.Transactional;
import lombok.extern.log4j.Log4j2;

@Service
@Log4j2
public class TransactionService {
    
    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }
    

    public Transaction getTransactionById(UUID id){
            return transactionRepository.findById(id)
                .orElseThrow(() -> new TransactionErrorHandler(
                        TransactionErrorMessages.TRANSACTION_NOT_FOUND
                ));
    }
    @Transactional
    public Transaction addTransaction(TransactionRequest request) {
        try {
            Transaction transaction = new Transaction();
            transaction.setName(request.getName());
            transaction.setCategory(request.getCategory());
            transaction.setAmount(request.getAmount());
            transaction.setType(request.getType());
            transaction.setTransactionDate(request.getTransactionDate());
            log.info("Saving transaction: {}", transaction);
            return transactionRepository.save(transaction);
        } catch (Exception ex) {
            log.error("An unexpected error occurred while saving the transaction: {}", request, ex);
            throw new RuntimeException("An unexpected error occurred while saving the transaction.",ex);
        }
    }
    @Transactional
    public Transaction updateTransaction(
        UUID id,
        UpdateTransactionRequest request) {

    Transaction transaction = transactionRepository.findById(id)
            .orElseThrow(() -> new TransactionErrorHandler(
                    TransactionErrorMessages.TRANSACTION_NOT_FOUND
            ));

    if (request.getName() != null) {
        transaction.setName(request.getName());
    }

    if (request.getCategory() != null) {
        transaction.setCategory(request.getCategory());
    }

    if (request.getAmount() != null) {
        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Transaction amount must be greater than zero."
            );
        }
        transaction.setAmount(request.getAmount());
    }

    if (request.getType() != null) {
        transaction.setType(request.getType());
    }

    if (request.getTransactionDate() != null) {
        transaction.setTransactionDate(request.getTransactionDate());
    }

    return transactionRepository.save(transaction);
}
    
    public void deleteTransaction(UUID id) {
        if (!transactionRepository.existsById(id)) {
            throw new TransactionErrorHandler(TransactionErrorMessages.TRANSACTION_NOT_FOUND + " ID: " + id);
        }
        transactionRepository.deleteById(id);
        log.info("Transaction deleted successfully with ID: {}", id);
    }

    public List<Transaction> getAllTransactions() {
        try {
            return transactionRepository.findAll();
        } catch (Exception ex) {
            log.error("An unexpected error occurred while retrieving all transactions.", ex);
            throw new RuntimeException("An unexpected error occurred while retrieving all transactions.");
        }
    }
}
