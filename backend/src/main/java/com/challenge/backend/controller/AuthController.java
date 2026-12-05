package com.challenge.backend.controller;

import com.challenge.backend.domain.PerfilUsuario;
import com.challenge.backend.domain.Usuario;
import com.challenge.backend.dto.LoginRequestDTO;
import com.challenge.backend.dto.LoginResponseDTO;
import com.challenge.backend.dto.RegistroRequestDTO;
import com.challenge.backend.repository.UsuarioRepository;
import com.challenge.backend.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequestDTO dto) {
        Usuario usuario = usuarioRepository.findByEmail(dto.email()).orElse(null);

        if (usuario == null || !passwordEncoder.matches(dto.senha(), usuario.getSenha())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("mensagem", "E-mail ou senha inválidos."));
        }

        String token = jwtService.gerarToken(usuario.getEmail(), usuario.getPerfil().name());

        LoginResponseDTO response = new LoginResponseDTO(
                token,
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getPerfil()
        );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/registrar")
    public ResponseEntity<?> registrar(@Valid @RequestBody RegistroRequestDTO dto) {
        if (usuarioRepository.findByEmail(dto.email()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("mensagem", "Este e-mail já está cadastrado."));
        }

        Usuario usuario = new Usuario();
        usuario.setNome(dto.nome());
        usuario.setEmail(dto.email());
        usuario.setSenha(passwordEncoder.encode(dto.senha()));
        usuario.setPerfil(PerfilUsuario.OPERADOR);

        Usuario usuarioSalvo = usuarioRepository.save(usuario);

        String token = jwtService.gerarToken(usuarioSalvo.getEmail(), usuarioSalvo.getPerfil().name());

        LoginResponseDTO response = new LoginResponseDTO(
                token,
                usuarioSalvo.getNome(),
                usuarioSalvo.getEmail(),
                usuarioSalvo.getPerfil()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}