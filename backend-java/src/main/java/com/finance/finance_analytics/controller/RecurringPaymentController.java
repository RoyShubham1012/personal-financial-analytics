package com.finance.finance_analytics.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.finance.finance_analytics.dto.RecurringPaymentRequest;
import com.finance.finance_analytics.dto.RecurringPaymentStatusRequest;
import com.finance.finance_analytics.entity.RecurringPayment;
import com.finance.finance_analytics.service.RecurringPaymentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/recurring-payments")
public class RecurringPaymentController {

    private final RecurringPaymentService recurringPaymentService;

    public RecurringPaymentController(RecurringPaymentService recurringPaymentService) {
        this.recurringPaymentService = recurringPaymentService;
    }

    @GetMapping
    public ResponseEntity<List<RecurringPayment>> getAll() {
        return ResponseEntity.ok(recurringPaymentService.getAll());
    }

    @PostMapping
    public ResponseEntity<RecurringPayment> create(@Valid @RequestBody RecurringPaymentRequest request) {
        return ResponseEntity.ok(recurringPaymentService.create(request));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<RecurringPayment> setActive(
            @PathVariable UUID id,
            @Valid @RequestBody RecurringPaymentStatusRequest request) {
        return ResponseEntity.ok(recurringPaymentService.setActive(id, request.getActive()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        recurringPaymentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
