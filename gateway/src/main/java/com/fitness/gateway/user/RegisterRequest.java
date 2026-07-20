package com.fitness.gateway.user;


import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank(message = "Email is required")
    @Email(message ="Invalid Email format")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Email(message ="Password must atleast contain spl character")
    private String password;
    private String keycloakId;
    private String firstName;
    private String lastName;


}
