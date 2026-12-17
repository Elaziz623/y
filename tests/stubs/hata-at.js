// tests/hata.spec.js: bu sitenin bir dosyasından gelen, içinde kişisel veri geçen yakalanmamış hata
setTimeout(function hataAt() { JSON.parse('{"eposta":"recep@test.com","not":"gizli yemek notu 1234567"'); }, 0);
