package com.finance.finance_analytics.exception;
public class TransactionErrorMessages {
    public static final String TRANSACTION_NOT_FOUND = "Transaction not found with the given ID.";
    public static final String INVALID_TRANSACTION = "Invalid transaction details.";

    public static final String INTERNAL_SERVER_ERROR = "An unexpected error occurred.";

    public static final Error TRANSACTION_NOT_FOUND_ERROR = new Error(TRANSACTION_NOT_FOUND);
}