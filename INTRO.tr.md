# ConnectHub

ConnectHub, aynı sunucuya bağlı kullanıcıların odalarda gerçek zamanlı mesajlaşabileceği, yerelde çalışan bir sohbet uygulamasıdır.

## Neler yapabilirsin?

- Görünen bir ad seçerek sohbet odalarına katılabilirsin.
- Yeni mesajları ve odada kimlerin bulunduğunu sayfayı yenilemeden görebilirsin.
- Bir odaya yeniden katıldığında yakın geçmişteki mesajları okuyabilirsin.

## Nasıl çalışır?

Tarayıcı mesajları HTTP üzerinden gönderir. Node.js sunucusu yeni mesajları ve katılımcı listesini Server-Sent Events (SSE) ile odadaki tarayıcılara iletir. Mesaj geçmişi yerel bir JSON dosyasında saklanır. Görünen adlar oturum kimliği olarak doğrulanmaz.

Kurulum ve test adımları için [README](README.md) dosyasına bak.
