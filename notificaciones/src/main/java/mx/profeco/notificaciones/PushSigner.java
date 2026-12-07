package mx.profeco.notificaciones;
import nl.martijndwars.webpush.*;
/** Builds the encrypted RFC 8291 request; Java HttpClient supplies bounded timeouts. */
public class PushSigner extends PushService {
    public PushSigner(String publica,String privada,String subject) throws java.security.GeneralSecurityException {super(publica,privada,subject);}
    public HttpRequest preparar(Notification n) throws Exception {return prepareRequest(n,Encoding.AES128GCM);}
}
