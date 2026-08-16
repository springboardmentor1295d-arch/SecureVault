package com.securevault.specification;

import com.securevault.entity.Category;
import com.securevault.entity.Credential;
import org.springframework.data.jpa.domain.Specification;

public class CredentialSpecification {

    private CredentialSpecification() {
    }

    public static Specification<Credential> filterCredentials(
            Long userId,
            Category category,
            String title,
            String username,
            String website
    ) {

        return (root, query, cb) -> {

            // Only credentials belonging to the logged-in user
            // and not soft-deleted
            var predicate = cb.and(
                    cb.equal(root.get("user").get("id"), userId),
                    cb.isFalse(root.get("deleted"))
            );

            if (category != null) {
                predicate = cb.and(
                        predicate,
                        cb.equal(root.get("category"), category)
                );
            }

            if (title != null && !title.isBlank()) {
                predicate = cb.and(
                        predicate,
                        cb.like(
                                cb.lower(root.get("title")),
                                "%" + title.toLowerCase() + "%"
                        )
                );
            }

            if (username != null && !username.isBlank()) {
                predicate = cb.and(
                        predicate,
                        cb.like(
                                cb.lower(root.get("username")),
                                "%" + username.toLowerCase() + "%"
                        )
                );
            }

            if (website != null && !website.isBlank()) {
                predicate = cb.and(
                        predicate,
                        cb.like(
                                cb.lower(root.get("website")),
                                "%" + website.toLowerCase() + "%"
                        )
                );
            }

            return predicate;
        };
    }
}