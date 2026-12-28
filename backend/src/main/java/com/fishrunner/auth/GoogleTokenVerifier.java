package com.fishrunner.auth;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class GoogleTokenVerifier {

    public record GoogleProfile(String email, String name) {}

    private static final String TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo?access_token={token}";
    private static final String USER_INFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

    private final RestClient http = RestClient.create();
    private final String expectedClientId;

    public GoogleTokenVerifier(@Value("${app.google.client-id}") String expectedClientId) {
        this.expectedClientId = expectedClientId;
    }

    public GoogleProfile verify(String accessToken) {
        try {
            JsonNode tokenInfo = http.get().uri(TOKEN_INFO_URL, accessToken).retrieve().body(JsonNode.class);
            boolean issuedForThisApp = tokenInfo != null && !expectedClientId.isBlank()
                    && expectedClientId.equals(tokenInfo.path("aud").asText());
            boolean emailVerified = tokenInfo != null && "true".equals(tokenInfo.path("email_verified").asText());
            if (!issuedForThisApp || !emailVerified) {
                throw rejected();
            }

            JsonNode profile = http.get().uri(USER_INFO_URL)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                    .retrieve().body(JsonNode.class);

            String email = tokenInfo.path("email").asText();
            String fallbackName = email.substring(0, email.indexOf('@'));
            String name = profile == null ? fallbackName : profile.path("name").asText(fallbackName);
            return new GoogleProfile(email, name);
        } catch (RestClientException unreachableOrInvalid) {
            throw rejected();
        }
    }

    private static ResponseStatusException rejected() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google sign-in could not be verified");
    }
}
