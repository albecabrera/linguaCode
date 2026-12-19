# Vertretungsstunden-Lobby

1. `server/vertretungsstunden-lobby.php` auf den eigenen PHP-Webspace hochladen.
2. `server/data/` anlegen und für den PHP-Prozess beschreibbar machen (`chmod 775 server/data` oder die passende Rechte-Einstellung des Hosters).
3. In der statischen Anwendung `LOBBY_URL` auf die URL von `vertretungsstunden-lobby.php` setzen. Ein leerer Wert deaktiviert die Lobby.

Die API verwendet JSON-POSTs mit `?action=create|join|state|update`. `join` überträgt ausschließlich den gewählten Spitznamen; Schachzüge und lokale Spielstände bleiben im Browser. Räume werden als JSON-Dateien gespeichert, mit `flock` geschützt und nach 12 Stunden Inaktivität entfernt. Für lokale Tests:

```sh
php -S 127.0.0.1:8099 -t server
```
