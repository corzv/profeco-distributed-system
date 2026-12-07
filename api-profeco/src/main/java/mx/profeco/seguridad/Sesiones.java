package mx.profeco.seguridad;

import io.quarkus.elytron.security.common.BcryptUtil;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;
import mx.profeco.entidades.*;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
public class Sesiones {
    public static final String COOKIE = "profeco_session";
    public static final int SEGUNDOS = 8 * 60 * 60;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String HASH_FICTICIO = BcryptUtil.bcryptHash("NoEsUnaCuentaReal-2026", 12);
    @ConfigProperty(name = "profeco.auth.cookie-secure", defaultValue = "false") boolean secure;
    public record Resultado(Usuario usuario, String token, boolean bloqueado) {}

    public static String hash(String token) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8))); }
        catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    public Usuario autenticar(String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{43}")) return null;
        SesionUsuario s = SesionUsuario.find("tokenHash = ?1 and expira > ?2", hash(token), Instant.now()).firstResult();
        return s == null ? null : s.usuario;
    }
    @Transactional
    public Resultado login(String correo, String password) {
        Usuario u = Usuario.find("correo", correo).firstResult();
        Instant now = Instant.now();
        if (u != null && u.bloqueadoHasta != null && u.bloqueadoHasta.isAfter(now)) return new Resultado(null, null, true);
        boolean valido = BcryptUtil.matches(password, u == null ? HASH_FICTICIO : u.contrasena);
        if (!valido || u == null) {
            if (u != null) { u.fallosLogin++; if (u.fallosLogin >= 6) { u.bloqueadoHasta = now.plusSeconds(300); u.fallosLogin = 0; } }
            return new Resultado(null, null, false);
        }
        u.fallosLogin = 0; u.bloqueadoHasta = null;
        return new Resultado(u, crear(u), false);
    }
    public String crear(Usuario usuario) {
        SesionUsuario.delete("expira < ?1", Instant.now());
        byte[] bytes = new byte[32]; RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        SesionUsuario s = new SesionUsuario(); s.usuario = usuario; s.tokenHash = hash(token); s.expira = Instant.now().plusSeconds(SEGUNDOS); s.persist();
        return token;
    }
    @Transactional
    public void cerrar(String token) { if (token != null) SesionUsuario.delete("tokenHash", hash(token)); }
    public jakarta.ws.rs.core.NewCookie cookie(String token, boolean borrar) {
        return new jakarta.ws.rs.core.NewCookie.Builder(COOKIE).value(borrar ? "" : token).path("/").httpOnly(true).secure(secure)
                .sameSite(jakarta.ws.rs.core.NewCookie.SameSite.LAX).maxAge(borrar ? 0 : SEGUNDOS).build();
    }
    public static String correo(String value) { return value == null ? "" : value.trim().toLowerCase(Locale.ROOT); }
    public static boolean correoValido(String value) { return value.length() <= 254 && value.matches("[^\\s@]+@[^\\s@]+[.][^\\s@]+"); }
    public static boolean claveValida(String value) { return value != null && value.length() >= 12 && value.getBytes(StandardCharsets.UTF_8).length <= 72; }
}
