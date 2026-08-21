package com.securevault.mapper;

import com.securevault.dto.CredentialResponse;
import com.securevault.entity.Credential;
import com.securevault.util.AESUtil;

public class CredentialMapper {

    private CredentialMapper() {
    }

    public static CredentialResponse toResponse(Credential credential) {

        if (credential == null) {
            return null;
        }

        CredentialResponse response = new CredentialResponse();

        response.setId(credential.getId());
        response.setTitle(credential.getTitle());
        response.setUsername(credential.getUsername());

        // Return decrypted password
        response.setPassword(
                AESUtil.decrypt(credential.getPassword())
        );

        response.setWebsite(credential.getWebsite());
        response.setNotes(credential.getNotes());
        response.setCategory(credential.getCategory());
        response.setFavorite(credential.getFavorite());

        return response;
    }
}