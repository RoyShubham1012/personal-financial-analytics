package com.finance.finance_analytics.exception;

public class TransactionErrorHandler extends RuntimeException {
    public TransactionErrorHandler(String message) {
        super(message);
    }
    
}
