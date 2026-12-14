@AGENTS.md

## Yalnız Claude Code için

- Kurallar yukarıda içe aktarılan `AGENTS.md` dosyasındadır; Codex ve Antigravity de onu okur. Bu dosyaya yalnız Claude Code'a özgü notlar girer.
- Proje bilgisini kendi belleğine (memory) yazma; öbür ajanlar orayı göremez. Kalıcı kural ya da sahibinin kararı `AGENTS.md`'ye veya `belgeler/KARARLAR.md`'ye, güncel durum devir defterine (`DEVIR.md`) gider. Bellek yalnız Claude Code'un kendi araçlarıyla ilgili notlar içindir. Bellekteki eski bir not `AGENTS.md` ile çelişirse `AGENTS.md` geçerlidir.
- Oturum, kullanım sınırı yüzünden uzun süre bekledikten sonra sürüyorsa bağlamındaki dal ve dosya bilgisi eskimiş olabilir; önce `node araclar/devir.mjs durum` çalıştır.
