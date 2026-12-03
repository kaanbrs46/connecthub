# ConnectHub

ConnectHub, aynı sunucuya bağlı kullanıcıların odalarda gerçek zamanlı mesajlaşabileceği, yerelde çalışan bir sohbet uygulamasıdır.

## Neler yapabilirsin?

- Hesap oluşturup oturum açarak sohbet odalarına katılabilirsin.
- Yeni mesajları ve odada kimlerin bulunduğunu sayfayı yenilemeden görebilirsin.
- Bir odaya yeniden katıldığında yakın geçmişteki mesajları okuyabilirsin.

## Nasıl çalışır?

Tarayıcı mesajları HTTP üzerinden gönderir. Node.js sunucusu yeni mesajları ve katılımcı listesini Server-Sent Events (SSE) ile odadaki tarayıcılara iletir. Hesaplar, mesaj geçmişi ve okunma bilgileri SQLite’ta tutulur.

Kurulum ve test adımları için [README](README.md) dosyasına bak.
