package com.finance.finance_analytics.controller;
import java.util.UUID;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.finance.finance_analytics.dto.TransactionRequest;
import com.finance.finance_analytics.dto.UpdateTransactionRequest;
import com.finance.finance_analytics.entity.Transaction;
import com.finance.finance_analytics.service.TransactionService;

import jakarta.validation.Valid;
import lombok.extern.log4j.Log4j2;



@RestController
@RequestMapping("/transactions")
@Log4j2
public class TransactionController {

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    private final TransactionService transactionService;


    @PostMapping
    public ResponseEntity<Object> addTransaction(@Valid @RequestBody TransactionRequest entity) {
        log.info("Received request to add transaction: {}", entity);
        Transaction savedTransaction = transactionService.addTransaction(entity);
        log.info("Transaction added successfully: {}", savedTransaction);
        return ResponseEntity.ok(savedTransaction);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Object> getTransactionById(@PathVariable UUID id) {
        log.info("Received request to get transaction by ID: {}", id);
        Transaction transaction = transactionService.getTransactionById(id);
        log.info("Retrieved transaction: {}", transaction);
        return ResponseEntity.ok(transaction);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Object> updateTransaction(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateTransactionRequest request) {
        log.info("Received request to update transaction with ID: {}", id);
        Transaction updatedTransaction = transactionService.updateTransaction(id, request);
        log.info("Transaction updated successfully: {}", updatedTransaction);
        return ResponseEntity.ok(updatedTransaction);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Object> deleteTransaction(@PathVariable UUID id) {
        log.info("Received request to delete transaction with ID: {}", id);
        transactionService.deleteTransaction(id);
        log.info("Transaction deleted successfully with ID: {}", id);
        return ResponseEntity.noContent().build();
    }
    @GetMapping
    public ResponseEntity<List<Transaction>> getAllTransactions() {
        log.info("Received request to get all transactions");
        var transactions = transactionService.getAllTransactions();
        log.info("Retrieved {} transactions", transactions.size());
        return ResponseEntity.ok(transactions);
    }
}
