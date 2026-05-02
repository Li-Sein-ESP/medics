package tn.esprit.medicare.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JwtResponse {
    private String token;
    private String type;
    private Long id;
    private String email;
    private String userType;
    private String firstName;
    private String lastName;

    public static JwtResponse build(String token, Long id, String email, String userType, String firstName, String lastName) {
        return JwtResponse.builder()
                .token(token)
                .type("Bearer")
                .id(id)
                .email(email)
                .userType(userType)
                .firstName(firstName)
                .lastName(lastName)
                .build();
    }
}