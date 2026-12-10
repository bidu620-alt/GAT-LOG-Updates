# Pacote legado retirado em 12/11/2026

O ZIP 1.0 foi detectado como ameaca pelo Microsoft Defender. A causa exata nao foi determinada. Os tres downloads binarios legados foram retirados da branch principal; o historico Git permanece disponivel para auditoria. Nao restaure nem recomende o pacote antigo.

O manifesto aponta para o pacote 1.4.4 recompilado do fonte correspondente, com testes de danos e verificacao do Defender documentados em releases/TruckSimGPS_1.4.4_BiduLog_Danos_VERIFICACAO.json. Essa verificacao nao constitui garantia absoluta de seguranca.

O workflow build-trucksim-gps-gat.yml e legado e nao deve republicar o pacote 1.0. Sua substituicao deve fixar a base 1.4.4 e exigir testes e verificacao de seguranca antes da publicacao.

## Atualização em 10/12/2026

A distribuição ativa agora usa PC Telemetry 2.1.0 no BiduLog 1.0.68.43. O script Build-Gps210.ps1 fixa o fonte oficial por SHA256, preserva danos nullable, aplica SignalR 8.0.32 e testa o protocolo de dispositivo. O workflow release-telemetry-43-gps210 publica somente após testes de instalação e Defender. O pacote 1.0 continua retirado e o workflow legado permanece desativado.
