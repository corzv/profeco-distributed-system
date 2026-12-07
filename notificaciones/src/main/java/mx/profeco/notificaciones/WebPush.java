package mx.profeco.notificaciones;
import io.quarkus.runtime.StartupEvent;
import io.quarkus.scheduler.Scheduled;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.transaction.Transactional;
import java.security.*;
import java.security.spec.ECGenParameterSpec;
import java.net.URI;
import java.net.http.*;
import java.time.*;
import java.util.*;
import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.bouncycastle.jce.interfaces.*;
import nl.martijndwars.webpush.*;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.jboss.logging.Logger;
@ApplicationScoped
public class WebPush {
    private static final Logger LOG=Logger.getLogger(WebPush.class);
    @ConfigProperty(name="profeco.push.subject") String subject;
    private final HttpClient http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).followRedirects(HttpClient.Redirect.NEVER).build();
    @Transactional
    void iniciar(@Observes StartupEvent evento) throws Exception {
        Security.addProvider(new BouncyCastleProvider());
        if(VapidClave.findById(1L)!=null) return;
        var generator=KeyPairGenerator.getInstance("EC","BC"); generator.initialize(new ECGenParameterSpec("secp256r1"));
        var pair=generator.generateKeyPair();
        VapidClave clave=new VapidClave(); clave.id=1L;
        clave.publica=Base64.getUrlEncoder().withoutPadding().encodeToString(((ECPublicKey)pair.getPublic()).getQ().getEncoded(false));
        byte[] raw=((ECPrivateKey)pair.getPrivate()).getD().toByteArray(); byte[] fixed=new byte[32];
        System.arraycopy(raw,Math.max(0,raw.length-32),fixed,Math.max(0,32-raw.length),Math.min(32,raw.length));
        clave.privada=Base64.getUrlEncoder().withoutPadding().encodeToString(fixed);clave.persist();
    }
    public String publica() { return ((VapidClave)VapidClave.findById(1L)).publica; }
    public static boolean endpointValido(String endpoint) {
        try {
            URI u=URI.create(endpoint);String host=u.getHost();
            return "https".equals(u.getScheme()) && u.getUserInfo()==null && (u.getPort()==-1||u.getPort()==443)
                && u.getFragment()==null && host!=null && (host.equals("fcm.googleapis.com")
                    || host.equals("updates.push.services.mozilla.com") || host.endsWith(".push.services.mozilla.com")
                    || host.equals("web.push.apple.com") || host.endsWith(".push.apple.com") || host.endsWith(".notify.windows.com"));
        } catch(Exception e) {return false;}
    }
    @Scheduled(every="5s",concurrentExecution=Scheduled.ConcurrentExecution.SKIP) @Transactional
    void enviarPendientes() {
        VapidClave clave=VapidClave.findById(1L); if(clave==null) return;
        List<EntregaPush> trabajos=EntregaPush.<EntregaPush>find("terminada = false and siguiente <= ?1 order by id",Instant.now()).page(0,5).list();
        for(EntregaPush t:trabajos) {
            SuscripcionPush s=SuscripcionPush.findById(t.suscripcionId);
            if(s==null || !s.usuarioId.equals(t.usuarioId)){t.terminada=true;continue;}
            t.intentos++;
            try {
                int status=enviar(s,clave);t.estadoHttp=status;
                if(status==404 || status==410) {s.delete();t.terminada=true;}
                else if(status>=200 && status<300) t.terminada=true;
                else if(status>=400 && status<500 && status!=429) t.terminada=true;
            } catch(Exception e) { if(e instanceof InterruptedException) Thread.currentThread().interrupt(); LOG.warnf("Fallo de Web Push en entrega %s; se reintentará sin perder la notificación",t.id); }
            if(t.intentos>=8)t.terminada=true;
            t.siguiente=Instant.now().plusSeconds(Math.min(3600,15L*(1L<<Math.min(t.intentos,8))));
        }
    }
    protected int enviar(SuscripcionPush s,VapidClave clave) throws Exception {
        // No report details, account identifiers or monetary amounts on the lock screen.
        var notification=new Notification(s.endpoint,s.p256dh,s.auth,"{\"title\":\"Profeco\",\"body\":\"Tienes una nueva notificación. Inicia sesión para consultarla.\"}".getBytes(java.nio.charset.StandardCharsets.UTF_8),3600);
        var post=new PushSigner(clave.publica,clave.privada,subject).preparar(notification);
        var request=java.net.http.HttpRequest.newBuilder(URI.create(s.endpoint)).timeout(Duration.ofSeconds(5));
        post.getHeaders().forEach(request::header);
        var response=http.send(request.POST(java.net.http.HttpRequest.BodyPublishers.ofByteArray(post.getBody())).build(),java.net.http.HttpResponse.BodyHandlers.discarding());
        return response.statusCode();
    }

}
