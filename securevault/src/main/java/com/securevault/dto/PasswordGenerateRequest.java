package com.securevault.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class PasswordGenerateRequest {

    @NotNull(message = "Length is required")
    @Min(value = 8, message = "Minimum length is 8")
    @Max(value = 64, message = "Maximum length is 64")
    private Integer length;

    @NotNull
    private Boolean uppercase;

    @NotNull
    private Boolean lowercase;

    @NotNull
    private Boolean numbers;

    @NotNull
    private Boolean symbols;

    public PasswordGenerateRequest() {
    }

    public Integer getLength() {
        return length;
    }

    public void setLength(Integer length) {
        this.length = length;
    }

    public Boolean getUppercase() {
        return uppercase;
    }

    public void setUppercase(Boolean uppercase) {
        this.uppercase = uppercase;
    }

    public Boolean getLowercase() {
        return lowercase;
    }

    public void setLowercase(Boolean lowercase) {
        this.lowercase = lowercase;
    }

    public Boolean getNumbers() {
        return numbers;
    }

    public void setNumbers(Boolean numbers) {
        this.numbers = numbers;
    }

    public Boolean getSymbols() {
        return symbols;
    }

    public void setSymbols(Boolean symbols) {
        this.symbols = symbols;
    }
}