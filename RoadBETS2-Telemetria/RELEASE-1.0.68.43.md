# BiduLog Telemetria 1.0.68.43 — GPS 2.1.0

Atualiza o GPS incluído no instalador completo e no ZIP do atualizador para a base oficial TruckSim GPS PC Telemetry 2.1.0.

As consultas de captura, perfil ativo, dashboard e voz agora enviam o identificador estável de dispositivo exigido pela versão 2.1.0. A identificação só é enviada ao GPS local em 127.0.0.1:31377. Remover o dispositivo no GPS continua bloqueando o cliente; não há desbloqueio automático nem alteração no protocolo oficial.

Preserva a adaptação dos cinco danos: amostra ausente/SDK desligado retorna null; dano real zero permanece zero. Inclui a correção SignalR/MessagePack 8.0.32 para GHSA-86xp-94pg-8r6r. Os fontes GPL correspondentes e as instruções de compilação são publicados com o pacote do GPS.

Mantém Dash Natal, Dash original, fila offline, diário, leitor de saves, conta e configurações. Não altera Central, pontuação nem entregas anteriores.

Feche ETS2/ATS e BiduLog antes de instalar. Se o GPS solicitar atualizar o plugin do jogo, faça isso com o simulador fechado. O aplicativo TruckSim GPS no celular precisa ser 1.5.0 ou superior, conforme a versão oficial 2.1.0.

O workflow release-telemetry-43-gps210 compila os fontes fixados por SHA256; testa danos, identificação local, limites, continuidade de viagens, marcas e passageiros; verifica a instalação isolada, o backup da atualização e os hashes; passa o payload e o instalador no Defender antes de atualizar o manifesto estável.
