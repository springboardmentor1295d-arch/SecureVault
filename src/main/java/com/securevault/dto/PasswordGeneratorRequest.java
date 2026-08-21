package com.securevault.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class PasswordGeneratorRequest {

    @NotNull(message = "Password length is required")
    @Min(value = 8, message = "Password length must be at least 8")
    @Max(value = 64, message = "Password length cannot exceed 64")
    private Integer length;

    @NotNull(message = "includeUppercase is required")
    private Boolean includeUppercase;

    @NotNull(message = "includeLowercase is required")
    private Boolean includeLowercase;

    @NotNull(message = "includeNumbers is required")
    private Boolean includeNumbers;

    @NotNull(message = "includeSymbols is required")
    private Boolean includeSymbols;

    public PasswordGeneratorRequest() {
    }

    public PasswordGeneratorRequest(Integer length,
                                    Boolean includeUppercase,
                                    Boolean includeLowercase,
                                    Boolean includeNumbers,
                                    Boolean includeSymbols) {
        this.length = length;
        this.includeUppercase = includeUppercase;
        this.includeLowercase = includeLowercase;
        this.includeNumbers = includeNumbers;
        this.includeSymbols = includeSymbols;
    }

    public Integer getLength() {
        return length;
    }

    public void setLength(Integer length) {
        this.length = length;
    }

    public Boolean getIncludeUppercase() {
        return includeUppercase;
    }

    public void setIncludeUppercase(Boolean includeUppercase) {
        this.includeUppercase = includeUppercase;
    }

    public Boolean getIncludeLowercase() {
        return includeLowercase;
    }

    public void setIncludeLowercase(Boolean includeLowercase) {
        this.includeLowercase = includeLowercase;
    }

    public Boolean getIncludeNumbers() {
        return includeNumbers;
    }

    public void setIncludeNumbers(Boolean includeNumbers) {
        this.includeNumbers = includeNumbers;
    }

    public Boolean getIncludeSymbols() {
        return includeSymbols;
    }

    public void setIncludeSymbols(Boolean includeSymbols) {
        this.includeSymbols = includeSymbols;
    }
}