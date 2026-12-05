package com.challenge.backend.dto;

import com.challenge.backend.domain.PerfilUsuario;

public record LoginResponseDTO(
        String token,
        String nome,
        String email,
        PerfilUsuario perfil
) {}