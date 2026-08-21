package com.securevault.dto;

public class LoginResponse {

    private String token;
    private boolean mfaRequired;
    private String challengeId;

    public LoginResponse() {
    }

    public LoginResponse(String token) {
        this(token, false, null);
    }

    public LoginResponse(String token, boolean mfaRequired, String challengeId) {
        this.token = token;
        this.mfaRequired = mfaRequired;
        this.challengeId = challengeId;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public boolean isMfaRequired() {
        return mfaRequired;
    }

    public void setMfaRequired(boolean mfaRequired) {
        this.mfaRequired = mfaRequired;
    }

    public String getChallengeId() {
        return challengeId;
    }

    public void setChallengeId(String challengeId) {
        this.challengeId = challengeId;
    }
}
