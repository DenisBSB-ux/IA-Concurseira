# Redes de Computadores — apostila


#### MATERIAL DE ESTUDO · INFORMÁTICA — REDES

Redes de Computadores

Apostila organizada pela sequência dos assuntos do edital

DPDF 2026 — Analista de Apoio à Assistência Judiciária — Informática / Redes

Matéria do edital: Redes de Computadores (12 assuntos)

Teoria objetiva, tabelas de consulta rápida e as pegadinhas que mais aparecem

nas questões de Redes. Complementa a lista de questões de Redes da plataforma.

Redes de Computadores — apostila por assuntos do edital · página 1 de 32

Sumário — assuntos do edital

1. Fundamentos de redes de computadores

2. Redes LAN, WAN e WLAN. Topologias e meios de transmissão

3. Ethernet e padrões IEEE 802

4. Protocolos TCP, UDP, IP, ICMP e ARP

5. Endereçamento IPv4 e IPv6, sub-redes, CIDR e NAT

6. Serviços e protocolos de rede: DNS, DHCP, NTP, HTTP/HTTPS, SSH e SNMP

7. VLAN, trunking e Spanning Tree

8. Roteamento estático e dinâmico

9. Redes privadas virtuais (VPN)

10. Equipamentos de rede: switches, roteadores, pontos de acesso e balanceadores de carga

11. Redes sem fio: conceitos, padrões, configuração e segurança

12. Redundância, alta disponibilidade, qualidade de serviço (QoS) e diagnóstico de redes Anexos: A) quadro de portas · B) tabela de sub-redes · C) pegadinhas recorrentes · D) comandos de diagnóstico. Como usar. Estude cada assunto na ordem do edital e resolva, em seguida, as questões da lista de Redes do mesmo tema. Os quadros "Pegadinhas" resumem o que as bancas

costumam trocar no enunciado.

Redes de Computadores — apostila por assuntos do edital · página 2 de 32

1. Fundamentos de redes de computadores

Assunto 1 do edital

1.1 Conceitos básicos

Uma rede de computadores interliga dispositivos (hosts, servidores, impressoras, equipamentos de rede) por meios de transmissão, segundo protocolos comuns, para

compartilhar recursos e trocar dados. Os elementos principais são: hosts (origem e destino), meio físico (cabo ou rádio), dispositivos de interconexão (hub, switch, roteador) e protocolos (regras de formato, ordem e controle das mensagens).

Comutação de circuitos: caminho dedicado durante a comunicação (telefonia clássica). Comutação de pacotes: a mensagem é dividida em pacotes que seguem caminhos

independentes e compartilham os enlaces (Internet, Ethernet, IP).

Sentido da transmissão: simplex (um só sentido, como a TV), half-duplex (nos dois sentidos, mas alternados, como o rádio comunicador) e full-duplex (simultâneo nos dois sentidos, como o telefone ou um enlace Ethernet com switch).

Arquiteturas: cliente-servidor (o servidor oferece o serviço, o cliente o solicita; papéis distintos) e peer-to-peer (P2P) (os nós são iguais e atuam como cliente e servidor ao mesmo tempo).

Internet é a rede mundial de redes (infraestrutura, protocolo TCP/IP); Web é um serviço sobre a Internet (HTTP, páginas e hipertexto). Intranet é a rede privada de uma organização que usa as mesmas tecnologias da Internet; extranet abre parte da intranet a parceiros autorizados.

1.2 Desempenho: termos que se confundem

| Termo | Significado |
|---|---|
| Largura de banda (banda) | Capacidade nominal do enlace, em bit/s (Mbps, Gbps). Mbps = megabits por segundo; 8 bits = 1 byte, então 100 Mbps ≈ 12,5 MB/s. |
| Vazão (throughput) | Taxa efetivamente obtida; é menor ou igual à largura de banda. |
| Latência (atraso) | Tempo para o dado ir da origem ao destino; RTT é o tempo de ida e volta. |
| Jitter | Variação da latência entre pacotes (prejudica voz e vídeo). |
| Perda de pacotes | Percentual de pacotes que não chegam (congestionamento, erro, descarte). |

Pegadinha. "600 Mbps" é velocidade do link; "500 GB" é quantidade de dados

(franquia, armazenamento). Mbps e GB não medem a mesma coisa.

Redes de Computadores — apostila por assuntos do edital · página 3 de 32

1.3 Modelo de referência OSI (ISO) — 7 camadas

| # | Camada | PDU | Função | Exemplos |
|---|---|---|---|---|
| 7 | Aplicação | Dados | Interface com o usuário/aplicativo; serviços de rede | HTTP, FTP, SMTP, DNS, DHCP |
| 6 | Apresentação | Dados | Formato, tradução, compressão e criptografia | TLS (conceitual), ASCII, JPEG |
| 5 | Sessão | Dados | Estabelece, mantém e encerra diálogos; pontos de verificação (checkpoints) e recuperação | NetBIOS, RPC |
| 4 | Transporte | Segmento (TCP) / datagrama (UDP) | Comunicação fim a fim, portas, controle de fluxo e de erros, segmentação | TCP, UDP |
| 3 | Rede | Pacote | Endereçamento lógico e roteamento | IP, ICMP, OSPF; roteador |
| 2 | Enlace de dados | Quadro (frame) | Endereço físico (MAC), acesso ao meio, detecção de erros no quadro | Ethernet, Wi-Fi, PPP; switch, bridge |
| 1 | Física | Bit | Transmissão de sinais pelo meio | Cabos, fibra, rádio; hub, repetidor |

Macete. De cima para baixo: Aplicação, Apresentação, Sessão, Transporte, Rede, Enlace, Física (7 → 1). Sessão = checkpoint; Apresentação = formato/criptografia; Transporte = fim a fim.

1.4 Arquitetura TCP/IP

| Camada TCP/IP | Equivale no OSI | Protocolos |
|---|---|---|
| Aplicação | Aplicação, Apresentação e Sessão (5–7) | HTTP, HTTPS, FTP, SMTP, POP3, IMAP, DNS, DHCP, SSH, SNMP |
| Transporte | Transporte (4) | TCP, UDP |
| Internet (Rede) | Rede (3) | IP, ICMP, ARP*, IGMP, protocolos de roteamento |
| Acesso à rede (Interface de rede / Enlace) | Enlace e Física (1–2) | Ethernet, Wi-Fi, PPP |

* O ARP é frequentemente tratado como protocolo da camada de rede (Internet) nas provas, embora faça a ponte com o enlace. O modelo TCP/IP tem 4 camadas (alguns autores usam 5, separando Física e Enlace).

1.5 Encapsulamento

Cada camada, ao enviar, acrescenta seu cabeçalho (o enlace também um trailer com o FCS): Dados → Segmento (porta) → Pacote (IP) → Quadro (MAC) → Bits. No destino ocorre o processo inverso (desencapsulamento).

Redes de Computadores — apostila por assuntos do edital · página 4 de 32

Pegadinhas do modelo OSI.

A camada Física não é "a mais próxima do usuário" — é a Aplicação.

Roteamento é da camada de Rede, não da Aplicação nem do Transporte.

O OSI é modelo de referência, não substitui protocolos; o TCP/IP é a pilha efetivamente usada.

Switch (MAC) = camada 2; roteador (IP) = camada 3; hub = camada 1. "Switch L3"

também roteia.

Detecção de erros no quadro = Enlace; confiabilidade fim a fim = Transporte.

Redes de Computadores — apostila por assuntos do edital · página 5 de 32

2. Redes LAN, WAN e WLAN. Topologias e meios

de transmissão

Assunto 2 do edital

2.1 Classificação por alcance

| Tipo | Alcance | Características |
|---|---|---|
| PAN | Metros (pessoal) | Bluetooth, USB sem fio |
| LAN | Sala, prédio, campus | Alta velocidade, baixa latência, meio próprio (Ethernet, Wi-Fi) |
| MAN | Cidade/região metropolitana | Interliga LANs; fibra, enlaces de operadora |
| WAN | Países, continentes | Enlaces de operadoras (MPLS, links dedicados, Internet); velocidade e confiabilidade variáveis |
| WLAN | LAN sem fio | Padrão IEEE 802.11 (Wi-Fi) |

2.2 Topologias

| Topologia | Descrição | Pontos fortes | Pontos fracos |
|---|---|---|---|
| Barramento | Todos num único cabo compartilhado | Pouco cabo, barato | Rompimento do cabo principal derruba a rede; colisões; obsoleta (coaxial) |
| Anel | Cada nó liga a dois vizinhos, em círculo | Acesso ordenado (token) | Falha de um nó/enlace pode afetar toda a rede (sem anel duplo) |
| Estrela | Todos ligados a um ponto central (hub/switch) | Gerência centralizada; falha de um cabo afeta só um nó; fácil expansão | Ponto central é ponto único de falha; mais cabos |
| Árvore (hierárquica) | Estrelas interligadas em níveis | Escalável, isolamento de falhas, fácil localizar erros | Dependência dos nós de topo |
| Malha (mesh) | Nós interligados entre si (completa ou parcial) | Redundância, múltiplos caminhos | Muitos cabos/portas, custo alto |

Topologia física × lógica. A mais usada em LANs cabeadas Ethernet é a estrela (física), com switch no centro, mesmo que logicamente haja outro comportamento.

2.3 Meios de transmissão guiados

Par trançado (UTP/STP)

Quatro pares de fios de cobre trançados (reduz interferência); conector RJ-45; alcance máximo de 100 m por lance (em cabeamento estruturado, 90 m permanentes + 10 m de cordões). UTP = sem blindagem; STP/FTP/S-FTP = com blindagem (maior imunidade, exige aterramento). Redes de Computadores — apostila por assuntos do edital · página 6 de 32

| Categoria | Frequência | Velocidade típica | Observações |
|---|---|---|---|
| 5e | 100 MHz | 1 Gbps (1000BASE-T) | Padrão básico atual |
| 6 | 250 MHz | 1 Gbps; 10 Gbps até ~55 m | Mais isolamento (separador interno) |
| 6A | 500 MHz | 10 Gbps até 100 m | Geralmente blindado |
| 7 | 600 MHz | 10 Gbps até 100 m | Blindagem geral e individual dos pares; conectores metálicos aterrados (GG45/TERA) |
| 7A | 1000 MHz | 40 Gbps a ~50 m; 100 Gbps a ~15 m | — |
| 8 | 2000 MHz | 25/40 Gbps até 30 m | Datacenter (curto alcance) |

Padrões T568A e T568B (ordem dos fios no RJ-45)

| Pino | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| T568B | BL | L | BV | A | BA | V | BM | M |
| T568A | BV | V | BL | A | BA | L | BM | M |

B = branco do; V = verde; L = laranja; A = azul; M = marrom (BL = branco do laranja etc.). Cabo direto: mesmo padrão nas duas pontas (PC–switch). Crossover: 568A numa ponta e 568B na outra (PC–PC, switch–switch); hoje o Auto-MDIX dispensa o crossover. Em Ethernet 10/100 usam-se os pares dos pinos 1-2 (transmissão) e 3-6 (recepção); em Gigabit usam-se os quatro pares.

Cabo coaxial e fibra óptica

Coaxial: núcleo de cobre, isolante, malha e capa; TV a cabo e Ethernet antiga

(10BASE2/10BASE5); hoje pouco usado em LAN.

Fibra óptica: transmite luz por núcleo de vidro/plástico (reflexão interna total); imune a interferência eletromagnética, grandes distâncias e velocidades.

| Monomodo (SMF) | Multimodo (MMF) |
|---|---|
| Núcleo 8–10 μm (típico 9 μm) | 50 ou 62,5 μm |
| Propagação Um único modo (feixe) | Vários modos |
| Alcance Dezenas de km | Centenas de metros (OM1–OM4/OM5) |
| Dispersão modal Não sofre | Sofre |
| Fonte/custo Laser; mais caro | LED/VCSEL; mais barato |
| Uso Backbone, WAN, telecom | LAN, datacenter, prédios |

Conectores de fibra: SC (quadrado, push-pull), LC (pequeno, usado em SFP), ST (baioneta), FC (rosca), MTP/MPO (multifibra). O conector RJ-45 é de cobre e não de fibra.

2.4 Cabeamento estruturado (EIA/TIA-568)

Conjunto padronizado de cabos, conectores e pontos de rede que facilita manutenção e expansão, independente de aplicação. Subsistemas: área de trabalho (tomada e cordão), cabeamento horizontal (até 90 m, do patch panel à tomada), sala de

telecomunicações/armário (rack) com patch panel e switches, backbone (entre armários e prédios) e sala de equipamentos/entrada de serviço. Patch panel centraliza e organiza os cabos (administração e remanejamento); patch cord é o cabo curto de manobra; rack abriga os equipamentos.

Redes de Computadores — apostila por assuntos do edital · página 7 de 32

Pegadinhas.

Cabeamento estruturado não aumenta a velocidade da Internet nem protege contra

ataques externos; seu propósito é organização, manutenção e expansão.

Coaxial RG-6 é cabo de TV; "extensão USB" não substitui cabeamento estruturado.

Multimodo tem núcleo maior; monomodo, menor e alcance maior.

568A começa pelo verde; 568B começa pelo laranja.

Redes de Computadores — apostila por assuntos do edital · página 8 de 32

3. Ethernet e padrões IEEE 802

Assunto 3 do edital

3.1 Ethernet (IEEE 802.3)

Tecnologia dominante de LAN cabeada (camadas 1 e 2). Em meio compartilhado (hub, coaxial) usa CSMA/CD (acesso múltiplo com detecção de colisão, half-duplex): escuta o meio, transmite e, se detecta colisão, aguarda um tempo aleatório (backoff exponencial). Com switch e enlaces ponto a ponto em full-duplex não há colisões e o CSMA/CD deixa de ser necessário.

Quadro Ethernet II

| Campo | Tamanho | Função |
|---|---|---|
| Preâmbulo + SFD | 7 + 1 bytes | Sincronismo e início do quadro |
| MAC de destino | 6 bytes | Endereço físico do destino |
| MAC de origem | 6 bytes | Endereço físico da origem |
| EtherType (ou comprimento) | 2 bytes | Protocolo carregado (0x0800 IPv4, 0x86DD IPv6, 0x0806 ARP) |
| Dados (payload) | 46 a 1500 bytes | MTU de 1500 bytes; com preenchimento (padding) se menor |
| FCS (CRC-32) | 4 bytes | Detecção de erros |

Tamanho do quadro: 64 a 1518 bytes (1522 com a etiqueta 802.1Q). O endereço MAC tem 48 bits (6 bytes, em hexadecimal): os 24 primeiros são o OUI (fabricante) e os 24 últimos identificam a placa. Broadcast = FF:FF:FF:FF:FF:FF. Há MAC unicast, multicast e broadcast. Domínios

Domínio de colisão: hub/repetidor têm um único domínio para todas as portas; cada porta do switch é um domínio de colisão separado.

Domínio de broadcast: o switch (sem VLAN) mantém um só domínio de broadcast; cada VLAN ou interface de roteador separa um domínio de broadcast.

Evolução e padrões Ethernet

| Padrão | Velocidade | Meio | Alcance |
|---|---|---|---|
| 10BASE-T (Ethernet) | 10 Mbps | UTP cat 3+ | 100 m |
| 100BASE-TX (Fast Ethernet) | 100 Mbps | UTP cat 5, 2 pares | 100 m |
| 1000BASE-T (Gigabit) | 1 Gbps | UTP cat 5e+, 4 pares | 100 m |
| 1000BASE-SX | 1 Gbps | Fibra multimodo, 850 nm | 220–550 m |
| 1000BASE-LX | 1 Gbps | Fibra multimodo/monomodo, 1310 nm | 550 m (MMF) até 5 km (SMF) |
| 1000BASE-CX | 1 Gbps | Cobre blindado (curto) | 25 m |
| 10GBASE-T | 10 Gbps | UTP cat 6A | 100 m |
| 10GBASE-SR / LR | 10 Gbps | Fibra multimodo / monomodo | 300 m / 10 km |

Macete. Short (curto, 850 nm, multimodo) × Long (longo, 1310 nm, mono ou multi). T = twisted pair. Fast Ethernet admite half e full-duplex; Gigabit também suporta full-duplex. Redes de Computadores — apostila por assuntos do edital · página 9 de 32

3.2 Outros padrões da família IEEE 802

| Padrão | Assunto |
|---|---|
| 802.3 | Ethernet (802.3af/at/bt: PoE — alimentação pela rede; 802.3ad: agregação de links/LACP) |
| 802.1D / 802.1w / 802.1s | Spanning Tree (STP) / Rapid STP / Multiple STP |
| 802.1Q | VLAN e trunk (etiquetamento de quadros) |
| 802.1p | Prioridade de quadros (CoS, 3 bits) |
| 802.1X | Controle de acesso por porta (autenticação, EAP/RADIUS) |
| 802.11 | Redes locais sem fio (Wi-Fi) |
| 802.15 | Redes pessoais (802.15.1 Bluetooth; 802.15.4 Zigbee) |
| 802.16 | WiMAX (banda larga sem fio metropolitana) |

3.3 Codificação

Na codificação Manchester há uma transição no meio de cada bit, o que dá sincronismo ao receptor (evita erros em longas sequências de 0s e 1s). Na convenção do enunciado das provas: bit 0 → 01 e bit 1 → 10. Exemplo: 11001101 → 10 10 01 01 10 10 01 10.

Redes de Computadores — apostila por assuntos do edital · página 10 de 32

4. Protocolos TCP, UDP, IP, ICMP e ARP

Assunto 4 do edital

4.1 IP (Internet Protocol) — camada de rede

Fornece endereçamento lógico e encaminhamento de pacotes (datagramas) entre redes, com serviço de melhor esforço: não orientado a conexão e não confiável (sem garantia de entrega, ordem ou ausência de duplicatas; isso é delegado ao TCP).

Cabeçalho IPv4 (mínimo de 20 bytes)

| Campo | Observação |
|---|---|
| Versão, IHL | Versão = 4; IHL = tamanho do cabeçalho |
| Tipo de serviço/DSCP | Marcação de QoS |
| Comprimento total | Até 65.535 bytes |
| Identificação, flags, deslocamento | Fragmentação e remontagem |
| TTL | Decrementado a cada salto; ao chegar a 0 o pacote é descartado (evita loops) e gera ICMP "tempo excedido" |
| Protocolo | Camada superior: 1 = ICMP, 6 = TCP, 17 = UDP, 89 = OSPF |
| Checksum | Verifica só o cabeçalho |
| IP de origem e destino | 32 bits cada |

IPv6: cabeçalho fixo de 40 bytes, sem checksum e sem fragmentação nos roteadores (só na origem), com campos Traffic Class, Flow Label, Next Header e Hop Limit (equivale ao TTL). 4.2 TCP (Transmission Control Protocol) — transporte

Orientado a conexão, confiável, entrega ordenada, sem duplicatas; comunicação fim a fim identificada por portas.

Abertura (three-way handshake): cliente envia SYN; servidor responde SYN+ACK;

cliente envia ACK. Encerramento: FIN/ACK de cada lado (quatro etapas); RST aborta a conexão.

Confiabilidade: números de sequência, confirmações (ACK) e retransmissão após

temporizador ou ACKs duplicados.

Controle de fluxo: janela deslizante anunciada pelo receptor (para o emissor não sobrecarregar o receptor).

Controle de congestionamento (para não sobrecarregar a rede): slow start, congestion avoidance, fast retransmit/fast recovery.

Cabeçalho mínimo de 20 bytes: portas de origem e destino, sequência, confirmação, flags (SYN, ACK, FIN, RST, PSH, URG), janela, checksum.

Usado por HTTP/HTTPS, FTP, SMTP, SSH, POP3, IMAP.

4.3 UDP (User Datagram Protocol) — transporte

Sem conexão, sem confirmação, sem retransmissão, sem controle de

fluxo/congestionamento; entrega "melhor esforço".

Cabeçalho de apenas 8 bytes: porta de origem, porta de destino, comprimento e soma de verificação (checksum, o campo usado para detectar erros).

Redes de Computadores — apostila por assuntos do edital · página 11 de 32

Menor sobrecarga e menor latência; usado onde a perda eventual é tolerada ou onde a aplicação cuida da confiabilidade: DNS, DHCP, NTP, SNMP, VoIP/RTP, streaming, jogos, TFTP.

| TCP | UDP |
|---|---|
| Conexão Orientado a conexão | Sem conexão |
| Confiabilidade Sim (ACK, retransmissão) | Não |
| Ordem Garantida | Não garantida |
| Fluxo/congestionamento Sim | Não |
| Cabeçalho ≥ 20 bytes | 8 bytes |
| Uso típico Web, e-mail, arquivos | DNS, DHCP, voz, vídeo |

Portas e socket

Portas têm 16 bits (0–65535): conhecidas 0–1023, registradas 1024–49151,

dinâmicas/efêmeras 49152–65535. Um socket (endereço de socket) é a combinação

endereço IP + número de porta e identifica unicamente um processo de rede numa

máquina; uma conexão TCP é identificada pelo par de sockets (origem e destino).

4.4 ICMP (Internet Control Message Protocol)

Protocolo da camada de rede (IP protocolo 1; ICMPv6 no IPv6) que informa erros e testa condições; não transporta dados de aplicação. A mensagem tem tipo e código numérico que identificam o erro.

Echo request/reply (tipos 8 e 0): é o ping.

Destination unreachable (tipo 3): rede, host, protocolo ou porta inalcançável.

Time exceeded (tipo 11): TTL chegou a zero; o traceroute/tracert usa isso para descobrir os saltos.

Redirect (tipo 5): sugere rota melhor.

4.5 ARP (Address Resolution Protocol)

Resolve endereço IP → endereço MAC na rede local. O host envia um ARP request em broadcast ("quem tem o IP X?") e o dono do IP responde com um ARP reply unicast; o resultado fica no cache ARP (arp -a). O RARP faz o inverso (MAC → IP). No IPv6 a função é do NDP (via ICMPv6). Ataque típico: ARP spoofing/poisoning (resposta falsa para interceptar o tráfego, "man-in-the-middle").

Pegadinhas.

"O UDP garante a entrega sequencial..." é falso: quem garante é o TCP.

HTTP, SMTP, DNS, FTP são camada de aplicação; TCP e UDP são transporte; IP, ICMP e ARP são rede; Ethernet é enlace.

O TCP é orientado a conexão; afirmar que "não é orientado a conexão" torna o item errado.

O IP entrega de forma não confiável (melhor esforço).

O campo do UDP para detectar erro é a soma de verificação (e não "comprimento" nem as portas).

Redes de Computadores — apostila por assuntos do edital · página 12 de 32

5. Endereçamento IPv4 e IPv6, sub-redes, CIDR

e NAT

Assunto 5 do edital

5.1 IPv4

Endereço de 32 bits, escrito em quatro octetos decimais (0–255). Parte de rede + parte de host, separadas pela máscara. Endereços especiais: endereço de rede (todos os bits de host em 0) e broadcast (todos em 1) não são atribuíveis a hosts. Hosts utilizáveis = 2n − 2, em que n é o número de bits de host.

Classes (endereçamento classful)

| Classe | 1º octeto | Máscara padrão | Uso |
|---|---|---|---|
| A | 1–126 (0–127) | 255.0.0.0 (/8) | Redes muito grandes (127 = loopback) |
| B | 128–191 | 255.255.0.0 (/16) | Redes médias |
| C | 192–223 | 255.255.255.0 (/24) | Redes pequenas |
| D | 224–239 | — | Multicast |
| E | 240–255 | — | Reservada |

Endereços privados (RFC 1918) e especiais

| Faixa | CIDR | Classe |
|---|---|---|
| 10.0.0.0 a 10.255.255.255 | 10.0.0.0/8 | A |
| 172.16.0.0 a 172.31.255.255 | 172.16.0.0/12 | B |
| 192.168.0.0 a 192.168.255.255 | 192.168.0.0/16 | C |
| 127.0.0.0/8 | Loopback (127.0.0.1) | — |
| 169.254.0.0/16 | APIPA/link-local (sem DHCP) | — |
| 0.0.0.0 | "Qualquer"/rota padrão (0.0.0.0/0) | — |

Pegadinha. 1.1.1.0/24 e 8.8.8.8 são públicos (DNS da Cloudflare e do Google); 224.0.0.0/4 é multicast; 10.0.0.1 é privado, não público.

5.2 Máscara de sub-rede e CIDR

A notação CIDR (/n) informa quantos bits são de rede. Máscara e prefixo: /24 = 255.255.255.0; /25 =.128; /26 =.192; /27 =.224; /28 =.240; /29 =.248; /30 =.252. O CIDR elimina as classes (classless) e permite agregação de rotas (supernetting) e VLSM (sub-redes de tamanhos diferentes).

Como calcular (método do "salto")

1. Descubra o octeto interessante (onde a máscara deixa de ser 255 ou 0).

2. Tamanho do bloco = 256 − valor da máscara nesse octeto (ex.: /27 → 256 − 224 = 32).

3. A rede é o múltiplo do bloco imediatamente menor ou igual ao octeto do endereço; o broadcast é o último endereço do bloco (rede + bloco − 1).

Redes de Computadores — apostila por assuntos do edital · página 13 de 32

Exemplo: 187.214.177.64/27 bloco = 32

rede = 187.214.177.64 faixa útil =.65 a.94

broadcast = 187.214.177.95 máscara = 255.255.255.224

Exemplo: 201.183.167.160/27 → rede.160; broadcast.191

Exemplo: 146.164.59.64 com máscara 255.255.192.0 → /18 (classe B)

Outro exemplo (rede vizinha): em 212.199.176.0 com máscara.224 as sub-redes são.0,.32,.64,.96,.128,.160,.192,.224. O host.195 pertence ao bloco.192 (de.193 a.222 úteis, broadcast.223); os hosts.100 e.101 pertencem ao bloco.96 (.97 a.126, broadcast.127). Quantos hosts e quantas sub-redes

Hosts por sub-rede = 2(32 − prefixo) − 2. Ex.: /27 → 30; /24 → 254; /17 → 32.766; /21 → 2.046. Quantas sub-redes de um bloco maior: 2(novo prefixo − prefixo original). Ex.: de um /32 IPv6 saem 216 = 65.536 prefixos /48.

VLSM: aloque primeiro as sub-redes maiores. Para 32.000 hosts → /17; para 2.000 hosts → /21; para 249 hosts → /24.

5.3 IPv6

Endereço de 128 bits, em oito grupos de 16 bits em hexadecimal, separados por dois- pontos. Abreviação: omitem-se zeros à esquerda de cada grupo e pode-se usar "::" uma única vez para uma sequência de grupos zerados. Ex.:

2001:0db8:0000:0000:0000:0000:0000:0001 → 2001:db8::1.

Sem broadcast: usa unicast, multicast e anycast. O papel do ARP é do NDP (ICMPv6). Prefixos: 2000::/3 unicast global; FE80::/10 link-local (obrigatório em toda interface, usado na rede local); FC00::/7 unique local (equivalente aos privados); FF00::/8 multicast;::1 loopback;:: não especificado.

Sub-rede padrão /64; sites costumam receber /48 (ou /56) e provedores /32.

Autoconfiguração: SLAAC (o host monta o endereço com o prefixo anunciado pelo roteador + identificador de interface, por exemplo EUI-64 derivado do MAC) e DHCPv6.

Não usa máscara em decimal pontuado: usa-se o comprimento do prefixo (/64).

IPsec foi previsto como parte do IPv6 na especificação original, mas hoje é opcional. Transição: dual stack (IPv4 e IPv6 ao mesmo tempo), tunelamento (6to4, Teredo, 6in4) e tradução (NAT64/DNS64).

5.4 NAT (Network Address Translation)

Traduz endereços (e portas) da rede interna para a rede externa, permitindo que vários hosts com IP privado compartilhem um ou poucos IPs públicos, o que retardou o

esgotamento do IPv4.

| Tipo | Funcionamento |
|---|---|
| NAT estático | Mapeamento 1 para 1 fixo (um IP interno ↔ um IP público) |
| NAT dinâmico | Usa um conjunto (pool) de IPs públicos atribuídos conforme a demanda |
| PAT / NAPT / overload | Vários IPs internos compartilham um IP público, distinguidos pelas portas |

O NAT mantém uma tabela de traduções. Dificulta conexões de fora para dentro (exige redirecionamento de portas) e pode interferir em alguns protocolos. NAT não é mecanismo de segurança, ainda que oculte os IPs internos. O CGNAT é o NAT em escala feito pelo provedor. Redes de Computadores — apostila por assuntos do edital · página 14 de 32

Pegadinhas.

Máscara 255.255.255.0 deixa 8 bits para hosts (254 hosts), e não "só dois octetos de rede".

A máscara define a rede do endereço; não é "só para controle de acesso".

Classe B tem máscara padrão 255.255.0.0 (e não 255.0.0.0, que é a classe A).

IPv6 tem 128 bits (não 32) e foi criado para a Internet em larga escala, não só para redes pequenas.

No exercício de broadcast, confira se o ".255" realmente fecha o bloco: em /27 só fecha o bloco que termina em 255 (.224/27).

Redes de Computadores — apostila por assuntos do edital · página 15 de 32

6. Serviços e protocolos de rede: DNS, DHCP,

NTP, HTTP/HTTPS, SSH e SNMP

Assunto 6 do edital

6.1 DNS (Domain Name System)

Sistema hierárquico e distribuído que traduz nomes de domínio em endereços IP (e o inverso). Porta 53 (UDP nas consultas comuns; TCP para transferência de zona e respostas grandes). Camada de aplicação.

Hierarquia: raiz (".") → TLD (.com,.br,.gov) → domínios → subdomínios/hosts. FQDN (nome de domínio totalmente qualificado) indica a posição exata na hierarquia, terminando na raiz (ex.: www.tcdf.tc.df.gov.br.).

Servidores: raiz, TLD, autoritativo (detém a zona) e recursivo/resolvedor (consulta por conta do cliente e guarda em cache pelo tempo do TTL).

Consulta recursiva (o resolvedor entrega a resposta final) × iterativa (o servidor devolve a referência ao próximo servidor).

Zona direta (nome → IP) e zona reversa (IP → nome, registro PTR, domínio in-addr.arpa). DNSSEC adiciona autenticidade e integridade às respostas (assinaturas digitais: RRSIG, DNSKEY, DS); não criptografa. DoH/DoT criptografam a consulta.

| Registro | Função |
|---|---|
| A / AAAA | Nome → IPv4 / IPv6 |
| CNAME | Apelido (alias) de outro nome |
| MX | Servidor de e-mail do domínio (com prioridade) |
| NS | Servidores de nomes autoritativos da zona |
| PTR | IP → nome (zona reversa) |
| SOA | Início de autoridade da zona (serial, tempos, responsável) |
| TXT | Texto livre (SPF, DKIM, verificações) |
| SRV / CAA / RP / HINFO / LOC / NAPTR / AFSDB | Serviço; autorização de AC; responsável; informações do host; localização; reescrita de nomes; servidor AFS |

Pegadinha de diagnóstico. Se o site abre pelo IP mas não pelo nome, o problema está na resolução de nomes (DNS), não no DHCP nem no servidor web. "AAAAAA" não existe (o registro IPv6 é AAAA). O DNS traduz nomes em IPs; afirmar que "traduz IP para nome" como função principal inverte o conceito.

6.2 DHCP (Dynamic Host Configuration Protocol)

Atribui automaticamente a configuração de rede (IP, máscara, gateway padrão,

servidores DNS, sufixo de pesquisa, tempo de concessão) aos clientes, a partir de um escopo (intervalo) configurado no servidor. É o que torna o IP dinâmico. Roda sobre UDP: servidor 67, cliente 68.

DORA: Discover (broadcast do cliente) → Offer (oferta do servidor) → Request (cliente pede o IP ofertado) → Acknowledge (servidor confirma).

Concessão (lease) com prazo; o cliente tenta renovar na metade do tempo; ao expirar ou ser liberado, o IP volta ao pool.

Reservas (por MAC) dão IP fixo via DHCP; exclusões protegem faixas de IPs estáticos. Redes de Computadores — apostila por assuntos do edital · página 16 de 32

DHCP relay (ip helper) encaminha os broadcasts de uma VLAN/sub-rede ao servidor em outra rede.

Sem servidor DHCP o Windows usa APIPA (169.254.x.x).

Em IPv6, SLAAC e DHCPv6.

6.3 NTP (Network Time Protocol)

Sincroniza os relógios de dispositivos na rede (UDP 123) em uma hierarquia de stratum (stratum 0 = fonte de referência, como GPS/relógio atômico; stratum 1 = servidores ligados a ela; cada nível seguinte soma 1). O SNTP é a versão simplificada. Hora correta é essencial para logs e auditoria, certificados, Kerberos (tolerância de poucos minutos) e correlação de eventos.

6.4 HTTP e HTTPS

HTTP: protocolo de aplicação da Web, modelo requisição/resposta, sem estado (usa cookies para sessão). Porta 80 (TCP). HTTPS = HTTP sobre TLS, porta 443: confidencialidade, integridade e autenticação do servidor por certificado digital.

Métodos: GET (obter), POST (enviar/criar), PUT (substituir), PATCH (alterar parcialmente), DELETE (remover), HEAD (só cabeçalhos), OPTIONS.

Códigos de status: 1xx informativo; 2xx sucesso (200 OK, 201 Created); 3xx

redirecionamento (301 permanente, 302 temporário, 304 não modificado); 4xx erro do cliente (400, 401 não autenticado, 403 proibido, 404 não encontrado); 5xx erro do servidor (500, 502, 503, 504).

Versões: HTTP/1.1 (conexões persistentes); HTTP/2 (multiplexação, binário); HTTP/3 (sobre QUIC/UDP).

Servidores web: Apache (configuração principal em httpd.conf; em Unix-like, sob /etc), Nginx, IIS.

6.5 SSH (Secure Shell)

Acesso remoto e administração criptografados (TCP 22), com autenticação por senha ou, preferencialmente, chave pública; também faz túneis (port forwarding) e transferência de arquivos (SCP, SFTP). Sintaxe: ssh usuario@host. Substitui o Telnet (porta 23, texto claro) e o rlogin. Acesso remoto gráfico: RDP (TCP 3389), VNC.

6.6 SNMP (Simple Network Management Protocol)

Gerência de dispositivos de rede (roteadores, switches, servidores, impressoras). Componentes: gerente (NMS), agente (no dispositivo) e MIB (Management Information Base: base

hierárquica de objetos identificados por OID).

Operações: GET, GETNEXT, GETBULK (v2c/v3), SET, TRAP e INFORM (notificações do

agente ao gerente).

Portas UDP 161 (consultas ao agente) e UDP 162 (traps).

Versões: v1 e v2c usam community string (texto claro, fraca); v3 traz autenticação, integridade e criptografia (modelo USM).

MIB-II: grupos system, interfaces, at, ip, icmp, tcp, udp, egp, transmission (meio de transmissão/protocolos de enlace) e snmp. RMON estende a MIB com monitoração remota (estatísticas, histórico, alarmes, captura).

Áreas de gerência (FCAPS/ISO): falhas (detecção e recuperação de condições anormais), configuração, contabilização, desempenho e segurança.

Ferramentas: Zabbix, Nagios, Cacti, MRTG, PRTG, Lansweeper (inventário via WMI). Redes de Computadores — apostila por assuntos do edital · página 17 de 32

6.7 Outros protocolos de aplicação

| Serviço | Função | Transporte/porta |
|---|---|---|
| FTP | Transferência de arquivos (controle e dados) | TCP 21 (controle) e 20 (dados) |
| SFTP / FTPS | Transferência segura (sobre SSH / sobre TLS) | TCP 22 / 990 |
| TFTP | FTP simplificado, sem autenticação | UDP 69 |
| SMTP | Envio de e-mail | TCP 25 (587 submissão, 465 SMTPS) |
| POP3 | Baixar e-mail (em geral remove do servidor; sincronização unidirecional) | TCP 110 (995 seguro) |
| IMAP | E-mail mantido no servidor, sincronizado entre dispositivos | TCP 143 (993 seguro) |
| LDAP | Acesso a serviços de diretório (consulta e autenticação) | TCP/UDP 389 (636 LDAPS) |
| Syslog | Envio de logs | UDP 514 |

LDAP em poucas linhas. No diretório, cada entrada tem um DN (nome distinto, caminho completo, ex.: cn=Jose Maria,ou=People,dc=empresa,dc=com,dc=br) e um RDN (nome distinto relativo = o primeiro componente, cn=Jose Maria). No Active Directory, o LDAP é o protocolo de acesso ao diretório; as permissões são atribuídas, sobretudo, a grupos, e as políticas de grupo (GPO) configuram segurança e usuários.

Pegadinhas.

POP3 sincroniza em um sentido; é o IMAP que reflete as ações em todos os dispositivos. FTP serve para transferir arquivos, não "para apagar mensagens da caixa de correio" nem para criar backups.

DHCP distribui IPs; DNS resolve nomes; NAT traduz endereços; proxy intermedia o

acesso.

SSH usa a porta 22; HTTPS, 443; DNS, 53; SMTP, 25; POP3, 110.

Redes de Computadores — apostila por assuntos do edital · página 18 de 32

7. VLAN, trunking e Spanning Tree

Assunto 7 do edital

7.1 VLAN (Virtual LAN)

Divide logicamente um switch (ou uma rede de switches) em vários domínios de broadcast independentes, mesmo que os equipamentos estejam fisicamente juntos. Benefícios: segmentação, redução de broadcast, segurança e organização (por setor, função, tipo de tráfego como voz e dados).

Cada VLAN é uma sub-rede IP própria. A comunicação entre VLANs exige roteamento

(camada 3): roteador com sub-interfaces (router-on-a-stick) ou switch L3 com interfaces virtuais (SVI).

Portas de acesso (access) pertencem a uma só VLAN (o host não vê a etiqueta); portas de tronco (trunk) carregam várias VLANs.

VLAN nativa: tráfego sem etiqueta no tronco. VLAN 1 é a padrão.

VLANs exigem switch gerenciável; não são nativas de qualquer switch simples (não gerenciável).

Riscos: VLAN hopping (double tagging e negociação de tronco indevida); mitigação: desativar negociação automática (DTP), mudar a VLAN nativa e desligar portas não usadas. 7.2 Trunking e agregação

IEEE 802.1Q (padrão aberto): insere no quadro uma etiqueta de 4 bytes (TPID 0x8100 + prioridade 802.1p de 3 bits + DEI + VLAN ID de 12 bits = 4096 valores; 1 a 4094

utilizáveis). ISL é o protocolo antigo proprietário da Cisco. VTP (Cisco) propaga o cadastro de VLANs entre switches.

Agregação de links (EtherChannel/LAG, IEEE 802.3ad/LACP): combina várias portas

físicas em um enlace lógico (mais banda e redundância); STP vê o grupo como um só enlace. 7.3 Spanning Tree Protocol (STP)

Evita laços (loops) na camada 2, que causariam tempestade de broadcast, instabilidade da tabela MAC e duplicação de quadros, mantendo enlaces redundantes em estado de bloqueio, prontos para assumirem em caso de falha.

Os switches trocam BPDUs e elegem a ponte raiz (root bridge): menor Bridge ID

(prioridade — padrão 32768 — + endereço MAC). Cada switch não raiz escolhe a porta raiz (melhor caminho até a raiz); cada segmento tem uma porta designada; as demais ficam bloqueadas.

IEEE 802.1D (STP clássico): estados blocking, listening, learning, forwarding (e disabled); convergência de cerca de 30 a 50 s.

IEEE 802.1w (RSTP): convergência rápida (segundos); estados discarding, learning, forwarding; papéis adicionais alternate/backup. IEEE 802.1s (MSTP): várias instâncias para grupos de VLANs. PVST+/Rapid-PVST+ (Cisco): uma instância por VLAN.

Recursos de proteção: PortFast (portas de borda entram logo em forwarding), BPDU Guard (desliga a porta que receber BPDU), Root Guard (impede troca indevida da raiz), Loop Guard.

Redes de Computadores — apostila por assuntos do edital · página 19 de 32

Pegadinhas.

VLAN cria domínios de broadcast separados; sem roteamento, hosts de VLANs

diferentes não se comunicam.

O switch comum mantém um único domínio de broadcast; cada porta é um domínio de

colisão.

STP existe para evitar loops da camada 2 (não é protocolo de roteamento).

Menor prioridade/Bridge ID vence a eleição da raiz.

Redes de Computadores — apostila por assuntos do edital · página 20 de 32

8. Roteamento estático e dinâmico

Assunto 8 do edital

8.1 Fundamentos

O roteador (camada 3) encaminha pacotes entre redes consultando a tabela de roteamento (rede de destino/máscara, próximo salto ou interface, métrica). Vale a regra do prefixo mais longo (longest prefix match): entre as rotas que casam com o destino, usa-se a de maior máscara. A rota padrão (0.0.0.0/0) atende o que não tem rota específica; o gateway padrão é o roteador que o host usa para sair da sua rede.

8.2 Estático × dinâmico

| Roteamento estático | Roteamento dinâmico |
|---|---|
| Configuração Manual pelo administrador | Protocolos aprendem e trocam rotas |
| Adaptação a falhas/carga Não (alteração manual, lenta) | Sim, automática |
| Sobrecarga (CPU, banda) Nenhuma | Há troca de mensagens e cálculo |
| Escala Redes pequenas, rota padrão, stubs | Redes médias e grandes |
| Segurança/previsibilidade Alta | Depende de autenticação das mensagens |

8.3 Famílias de protocolos dinâmicos

IGP (dentro de um sistema autônomo): RIP, OSPF, EIGRP, IS-IS. EGP (entre sistemas autônomos): BGP. Sistema autônomo (AS) é um conjunto de redes sob uma única

administração e política de roteamento.

Vetor de distância: cada roteador anuncia sua tabela aos vizinhos ("roteamento por rumores"). RIP: métrica = número de saltos, máximo 15 (16 = inalcançável), atualizações a cada 30 s, UDP 520; RIPv1 classful por broadcast, RIPv2 classless por multicast 224.0.0.9. Mecanismos contra loops: split horizon, route poisoning, hold-down.

Estado de enlace: cada roteador conhece a topologia completa e calcula o menor caminho (algoritmo de Dijkstra/SPF). OSPF: protocolo aberto, metric = custo (baseado na largura de banda), divide a rede em áreas (a área 0 é o backbone), usa mensagens Hello, LSAs, eleição de DR/BDR em redes multiacesso, multicast 224.0.0.5/224.0.0.6, IP protocolo 89; convergência rápida. IS-IS é semelhante.

EIGRP: proprietário Cisco (hoje aberto parcialmente), híbrido, algoritmo DUAL.

BGP: protocolo de vetor de caminho (path vector), sobre TCP 179; troca informação de alcançabilidade entre sistemas autônomos na Internet e aplica políticas (atributos como AS-PATH, LOCAL_PREF, MED). eBGP entre ASs diferentes; iBGP dentro do mesmo AS.

Distância administrativa (preferência entre origens de rota)

| Origem | Distância | Origem | Distância |
|---|---|---|---|
| Rede conectada | 0 | RIP | 120 |
| Rota estática | 1 | eBGP | 20 |
| EIGRP | 90 | iBGP | 200 |
| OSPF | 110 |  |  |

Redes de Computadores — apostila por assuntos do edital · página 21 de 32

Menor distância administrativa = mais confiável. A métrica compara rotas de um mesmo protocolo. Convergência é o tempo que a rede leva para ter todas as tabelas coerentes após uma mudança; TTL protege contra loops de roteamento.

Pegadinhas.

BGP = entre sistemas autônomos; OSPF e RIP = dentro de um AS (protocolos internos). Questão de "anunciar redes e receber rotas de outros ASs" é BGP.

O BGP não controla QoS, não "gerencia roteamento interno de LAN" e não estabelece conexões seguras.

Roteamento estático não se ajusta sozinho; dinâmico altera rotas automaticamente conforme carga ou topologia.

Switch L2 não roteia; switch L3 roteia entre VLANs.

Redes de Computadores — apostila por assuntos do edital · página 22 de 32

9. Redes privadas virtuais (VPN)

Assunto 9 do edital

9.1 Conceito e tipos

A VPN cria um túnel entre dois pontos sobre uma rede pública (Internet) ou compartilhada, normalmente com criptografia, autenticação e integridade, de modo que o tráfego pareça uma rede privada (confidencialidade, integridade e autenticidade).

| Tipo | Descrição |
|---|---|
| Site-to-site (LAN-to-LAN) | Liga duas redes (matriz e filial) pelos roteadores/firewalls; transparente para os hosts |
| Acesso remoto (client-to-site) | Usuário individual conecta-se à rede da organização com um cliente VPN ou pelo navegador |
| Baseada em provedor (MPLS L3VPN/L2VPN) | Isolamento fornecido pela operadora; não é obrigatoriamente criptografada |

9.2 Protocolos

| Protocolo | Camada / observações |
|---|---|
| IPsec | Rede (camada 3). AH (IP 51): autenticação e integridade, sem criptografia. ESP (IP 50): confidencialidade + integridade/autenticação. Modo transporte (protege só o payload, host a host) × modo túnel (encapsula o pacote inteiro, usado em site-to-site). IKE negocia as associações de segurança (SA) — UDP 500; NAT-T usa UDP 4500. |
| SSL/TLS VPN | Aplicação (TCP/UDP 443); acesso remoto via navegador ou cliente leve, atravessa firewalls com facilidade. |
| L2TP/IPsec | L2TP (UDP 1701) cria o túnel e o IPsec cuida da segurança. |
| PPTP | Antigo (TCP 1723 + GRE); considerado inseguro e obsoleto. |
| GRE | Encapsulamento sem criptografia própria (protocolo IP 47); frequentemente combinado com IPsec. |
| OpenVPN / WireGuard | Soluções modernas sobre SSL/TLS ou criptografia moderna (WireGuard, UDP, enxuto). |

Split tunneling: só o tráfego destinado à rede corporativa vai pelo túnel; o restante sai direto à Internet. Sem ele (full tunnel), todo o tráfego passa pela VPN.

Pegadinhas.

A VPN protege o tráfego em trânsito; não substitui firewall, segmentação e controle de acesso internos.

VPN não é "rede de dispositivos infectados" (isso é botnet), nem é sinônimo de proxy. ESP criptografa; AH não criptografa (só autentica e garante integridade).

Redes de Computadores — apostila por assuntos do edital · página 23 de 32

10. Equipamentos de rede: switches,

roteadores, pontos de acesso e balanceadores

de carga

Assunto 10 do edital

10.1 Visão geral por camada

| Equipamento | Camada OSI | O que faz |
|---|---|---|
| Repetidor | 1 (Física) | Regenera e amplifica o sinal; estende o alcance; não filtra nada |
| Hub (concentrador) | 1 | Repetidor multiportas: retransmite tudo para todas as portas; um único domínio de colisão e de broadcast; half-duplex; obsoleto |
| Bridge (ponte) | 2 (Enlace) | Liga segmentos de rede e filtra o tráfego entre eles por endereço MAC; segmenta domínios de colisão |
| Switch L2 | 2 | Bridge multiportas: aprende MACs, monta a tabela MAC (CAM) e encaminha o quadro só à porta de destino |
| Switch L3 | 2 e 3 | Comuta e também roteia (entre VLANs) por IP |
| Roteador | 3 (Rede) | Encaminha pacotes entre redes diferentes por IP, define o melhor caminho; separa domínios de broadcast |
| Gateway | ≥ 3 (até 7) | Interliga redes com protocolos/arquiteturas distintas (conversão de protocolos); "gateway padrão" é o roteador de saída |
| Modem | 1 | Modula/demodula: adapta o sinal do meio do provedor (telefone, cabo, fibra) ao da rede local |
| Ponto de acesso (AP) | 1 e 2 | Provê conectividade entre dispositivos sem fio e a rede cabeada |
| Firewall | 3 a 7 | Filtra tráfego por regras (portas, IPs, estado, aplicação) |
| Balanceador de carga | 4 ou 7 | Distribui requisições entre servidores |

10.2 Switch

Aprendizado: lê o MAC de origem e associa à porta. Encaminhamento: se o MAC de

destino é conhecido, envia só àquela porta (forwarding); se desconhecido, faz flooding por todas as portas (exceto a de origem); broadcast sempre vai a todas as portas do mesmo domínio.

Cada porta = um domínio de colisão; todo o switch (sem VLAN) = um domínio de

broadcast.

Métodos: store-and-forward (recebe o quadro inteiro e verifica o FCS), cut-through (encaminha logo após ler o destino; menor latência) e fragment-free.

Switch gerenciável: VLANs, STP, espelhamento de portas, PoE, QoS, SNMP, segurança de porta. Switch não gerenciável: básico.

10.3 Roteador

Interliga LANs e WANs, mantém tabela de roteamento, faz NAT, pode distribuir IPs (DHCP) e aplicar ACLs/firewall.

O roteador de pequeno porte doméstico costuma reunir roteador + switch + ponto de acesso + modem/NAT + DHCP; por isso o enunciado costuma falar em "roteador wi-fi". Redes de Computadores — apostila por assuntos do edital · página 24 de 32

10.4 Ponto de acesso, controladora e mesh

O AP conecta clientes sem fio à rede cabeada (não roteia entre sub-redes). Em redes corporativas, as controladoras WLAN centralizam configuração, canais e potência de vários APs (APs "leves" via CAPWAP); há também redes mesh, em que APs se interligam sem fio. 10.5 Balanceador de carga (load balancer)

Distribui o tráfego entre vários servidores (pool) para dar escala, desempenho e alta disponibilidade. Apresenta ao cliente um IP virtual (VIP).

Camada 4: decide por IP/porta (TCP/UDP), rápido. Camada 7: decide pelo conteúdo (URL, cabeçalhos HTTP, cookies), permite roteamento por aplicação e offload de SSL/TLS. Algoritmos: round robin (rodízio), weighted (com pesos), least connections (menos conexões), least response time, IP hash (mesmo cliente, mesmo servidor).

Health checks: testes periódicos retiram do pool servidores com falha (failover). Persistência/sticky session: mantém o cliente no mesmo servidor.

Implementação: appliance (F5, Citrix), software (HAProxy, Nginx), serviço em nuvem. Pode ser feito em DNS (round robin de registros A) ou por Anycast.

O balanceador também pode ser um ponto único de falha: usa-se em par (ativo/standby). 10.6 Outros elementos

Proxy (servidor intermediário): filtra, controla acesso e guarda cache (geralmente compartilhado entre usuários), melhora tempo de resposta e economiza banda. Proxy reverso: fica do lado do servidor, oculta os servidores de back-end, faz balanceamento, cache e terminação TLS.

IDS detecta e alerta; IPS detecta e bloqueia; NGFW (firewall de nova geração) acrescenta controle por aplicação e identidade.

Patch panel (distribuição passiva de cabos), rack, patch cord, placa de rede (NIC), transceptor SFP/SFP+.

Pegadinhas.

Modem converte o sinal; não gerencia IPs nem define rotas.

Switch L2 não roteia entre redes IP; hub não identifica IP nem MAC.

Equipamento que "estende o alcance" = repetidor; que "liga segmentos filtrando por MAC" = bridge; que "determina o melhor caminho entre redes" = roteador.

Em sequência de associação: hub = física (todos); switch = enlace (MAC); roteador = rede (redes diferentes); repetidor = alcance.

Redes de Computadores — apostila por assuntos do edital · página 25 de 32

11. Redes sem fio: conceitos, padrões,

configuração e segurança

Assunto 11 do edital

11.1 IEEE 802.11 (Wi-Fi)

| Padrão | Nome comercial | Frequência | Velocidade máx. teórica | Destaques |
|---|---|---|---|---|
| 802.11b | — | 2,4 GHz | 11 Mbps | DSSS |
| 802.11a | — | 5 GHz | 54 Mbps | OFDM |
| 802.11g | — | 2,4 GHz | 54 Mbps | Compatível com b |
| 802.11n | Wi-Fi 4 | 2,4 e 5 GHz | 600 Mbps | MIMO, canais de 40 MHz |
| 802.11ac | Wi-Fi 5 | 5 GHz | ~6,9 Gbps | MU-MIMO (downlink), 256-QAM, beamforming, canais até 160 MHz |
| 802.11ax | Wi-Fi 6 / 6E | 2,4 e 5 GHz (6E: também 6 GHz) | 9,6 Gbps | OFDMA, MU-MIMO nos dois sentidos, 1024-QAM, TWT (economia) |
| 802.11be | Wi-Fi 7 | 2,4, 5 e 6 GHz | > 30 Gbps | Canais de 320 MHz, 4096-QAM, multi-link |

Macete. Wi-Fi 4 = n; Wi-Fi 5 = ac (só 5 GHz); Wi-Fi 6 = ax (2,4 e 5 GHz; 9,6 Gb/s; OFDMA; 1024-QAM). Roteadores "dual band" operam em 2,4 GHz e 5 GHz.

11.2 Conceitos

Modo infraestrutura: clientes (estações) associam-se a um AP: BSS (um AP e seus

clientes), ESS (vários APs com o mesmo SSID, permite roaming). SSID = nome da rede; BSSID = MAC do AP. Ad hoc (IBSS): estações sem AP.

Acesso ao meio: CSMA/CA (evita colisões, pois rádio não detecta colisão), com ACK a cada quadro e RTS/CTS opcional para tratar o problema do nó oculto.

2,4 GHz: maior alcance e penetração, mais interferência (micro-ondas, Bluetooth); canais 1, 6 e 11 não se sobrepõem (no Brasil, 1–13). 5 GHz: mais canais, menos interferência, mais velocidade, alcance menor. 6 GHz (Wi-Fi 6E/7): canais largos e limpos.

MIMO (várias antenas), MU-MIMO (vários clientes ao mesmo tempo), OFDMA (divide o canal em subcanais para vários clientes), beamforming (direciona o sinal para o cliente usando uma matriz de antenas, concentrando a energia em um feixe estreito).

Bluetooth (IEEE 802.15.1): curto alcance, 2,4 GHz, enlace pessoal entre dispositivos (não só smartphones). Zigbee (802.15.4), NFC, LTE/5G e WiMAX (802.16) são outras tecnologias sem fio.

11.3 Configuração de uma WLAN

Definir SSID, banda e canal (evitar sobreposição), largura do canal, potência,

segurança (WPA2/WPA3) e VLAN; ativar DHCP (no roteador ou servidor) e DNS.

Dois roteadores em cascata: o segundo (cliente) deve ter IP na mesma faixa do primeiro e gateway = IP do roteador ligado à Internet; evitar IP duplicado e endereços de

rede/broadcast.

Site survey: levantamento de cobertura e interferência para posicionar APs.

Redes de Computadores — apostila por assuntos do edital · página 26 de 32

11.4 Segurança em Wi-Fi

| Protocolo | Cifra/Autenticação | Situação |
|---|---|---|
| Aberta | Sem criptografia | Insegura |
| WEP | RC4 com IV curto | Quebrável em minutos; obsoleto |
| WPA | TKIP (RC4) | Transitório; descontinuado |
| WPA2 | AES-CCMP; PSK (pessoal) ou 802.1X/EAP + RADIUS (Enterprise) | Padrão consolidado; vulnerável a PSK fraca e ao ataque KRACK (mitigado por patches) |
| WPA3 | AES; SAE (substitui o PSK, resiste a dicionário offline), proteção de quadros de gerência (PMF) obrigatória, modo Enterprise de 192 bits | Mais seguro |

WPS (PIN) é vulnerável; desative. Ocultar SSID e filtro de MAC são medidas fracas (não substituem criptografia). Há ainda rogue AP (AP não autorizado), evil twin (AP falso com o mesmo nome) e ataques de deauth.

802.1X: autenticação por usuário/certificado (EAP) com servidor RADIUS; usado em redes corporativas.

Pegadinhas.

WEP não é o mais robusto; é o mais fraco. WPA2 usa AES/CCMP; WPA3 introduziu o SAE. Wi-Fi 6 = 802.11ax; 802.11ac = Wi-Fi 5 (só 5 GHz); "802.11ab" não existe.

2,4 GHz e 5 GHz são frequências em GHz (não MHz).

O ícone da rede sem fio no Windows são os arcos de sinal (não o Bluetooth nem o

volume).

Redes de Computadores — apostila por assuntos do edital · página 27 de 32

12. Redundância, alta disponibilidade, qualidade

de serviço (QoS) e diagnóstico de redes

Assunto 12 do edital

12.1 Redundância e alta disponibilidade

Disponibilidade = tempo em que o serviço está operacional ÷ tempo total. Alcança-se com eliminação de pontos únicos de falha (SPOF): links, equipamentos, fontes de energia, climatização e caminhos redundantes.

| Disponibilidade | Parada por ano |
|---|---|
| 99% ("dois noves") | ≈ 3,65 dias |
| 99,9% ("três noves") | ≈ 8 h 46 min |
| 99,99% ("quatro noves") | ≈ 52 min |
| 99,999% ("cinco noves") | ≈ 5 min |

MTBF = tempo médio entre falhas; MTTR = tempo médio de reparo; disponibilidade ≈ MTBF ÷ (MTBF + MTTR).

Técnicas e protocolos

Layer 2: enlaces redundantes com STP/RSTP; agregação de links (LACP/802.3ad);

empilhamento (stacking) de switches.

Gateway redundante (FHRP) — vários roteadores compartilham um IP virtual que serve de gateway padrão: HSRP (Cisco; ativo/standby), VRRP (padrão aberto, RFC; mestre/backup; IP protocolo 112) e GLBP (Cisco; balanceia entre os roteadores); em Linux/BSD, CARP. Roteamento: rotas e links de operadoras diferentes (multihoming, BGP), convergência rápida (OSPF), rotas de backup (estáticas flutuantes).

Balanceamento de carga e failover: distribui a carga e assume automaticamente quando um servidor ou link falha. É a técnica citada como mais eficaz para disponibilidade contínua.

Clusters, replicação de dados, fontes e nobreaks (energia), datacenter em níveis Tier: Tier I (básico, sem redundância), Tier II (componentes redundantes), Tier III (manutenção sem paradas, caminhos de distribuição múltiplos), Tier IV (tolerante a falhas).

12.2 QoS (Qualidade de Serviço)

Conjunto de técnicas para dar tratamento diferenciado a tipos de tráfego quando a rede está congestionada, controlando largura de banda, atraso (latência), jitter e perda. É importante para voz e vídeo (tempo real). Em geral, voz exige latência unidirecional abaixo de ~150 ms, jitter baixo (~30 ms) e perda inferior a ~1%.

Classificação e marcação: identificar o tráfego (por porta, IP, aplicação) e marcá-lo: DSCP (6 bits no campo ToS do IP, base do DiffServ), IP Precedence (3 bits) e CoS 802.1p (3 bits no quadro 802.1Q).

Modelos: best effort (sem QoS); IntServ (reserva por fluxo com RSVP, pouco escalável); DiffServ (classes tratadas salto a salto por PHB: EF — prioridade absoluta, usado para voz; AF — encaminhamento garantido por classes; BE — melhor esforço).

Filas: FIFO, prioridade (PQ), WFQ/CBWFQ (banda proporcional), LLQ (fila de prioridade estrita para voz + CBWFQ).

Redes de Computadores — apostila por assuntos do edital · página 28 de 32

Policing (descarta/remarca o excesso) × shaping (armazena e suaviza o excesso).

RED/WRED evitam congestionamento descartando pacotes de modo preventivo.

Protocolos de mídia: RTP (transporte de voz/vídeo em tempo real, sobre UDP) e RTCP (monitoramento da qualidade); VoIP usa SIP, H.323 e SCTP/RTP.

12.3 Diagnóstico de redes

Método: definir o problema, isolar a camada (de baixo para cima: cabo/porta → IP/gateway → DNS → aplicação), testar a hipótese e documentar. Perguntas úteis: afeta um usuário ou todos? O IP é válido na faixa? Alcança o gateway? Resolve nomes? A porta do serviço responde?

| Ferramenta ping | Para que serve Testa a alcançabilidade e o RTT com ICMP echo; primeiro teste (loopback 127.0.0.1, IP local, gateway, host remoto) |
|---|---|
| traceroute / tracert / pathping / mtr | Mostra os saltos até o destino (usa TTL/ICMP) e onde há latência ou perda |
| ipconfig /all, /release, /renew, /flushdns (Windows); ip a, ifconfig (Linux) | Configuração TCP/IP (IP, máscara, gateway, DNS, DHCP); renova o DHCP; limpa o cache DNS |
| nslookup / dig arp -a | Consulta registros DNS e testa servidores DNS Mostra a tabela ARP (IP ↔ MAC) |
| netstat / ss | Conexões ativas, portas em escuta e estatísticas |
| route print / ip route | Tabela de roteamento |
| nmap, telnet/nc | Varredura e teste de portas/serviços |
| Wireshark / tcpdump iperf | Captura e análise de pacotes (analisador de protocolo) Mede a vazão entre dois pontos |
| SNMP, NetFlow, Syslog; Zabbix, Nagios, Cacti, MRTG, PRTG | Monitoramento contínuo, alarmes e gráficos de tráfego |
| gpresult, whoami | Política de grupo aplicada; usuário atual (não são ferramentas de conectividade) |

Problemas comuns

Cabo/porta com defeito, duplex mismatch (um lado half e outro full → colisões e lentidão), IP duplicado, máscara ou gateway errado, falha de DHCP (169.254.x.x), DNS sem

resolução, loop de camada 2 (tempestade de broadcast), MTU inadequado, interferência no Wi-Fi.

Sem acesso a um recurso compartilhado: verificar também a configuração local da

máquina, e não só o servidor.

Pegadinhas.

O teste de conectividade (ping, tracert) ajuda a localizar falhas; não "só mede

velocidade".

Para disponibilidade contínua, a resposta é balanceamento de carga + failover (não IDS, controle de acesso ou testes de penetração).

O proxy e a VPN não resolvem disponibilidade; DiffServ trata classes de tráfego, IntServ reserva recursos por fluxo.

Redes de Computadores — apostila por assuntos do edital · página 29 de 32

Anexo A — Quadro de portas e protocolos

Consulta rápida

| Porta | Serviço | Transporte | Porta | Serviço | Transporte |
|---|---|---|---|---|---|
| 20/21 | FTP (dados/controle) | TCP | 143 / 993 | IMAP / IMAPS | TCP |
| 22 | SSH / SFTP / SCP | TCP | 161 / 162 | SNMP / traps | UDP |
| 23 | Telnet | TCP | 179 | BGP | TCP |
| 25 | SMTP | TCP | 389 / 636 | LDAP / LDAPS | TCP/UDP |
| 53 | DNS | UDP e TCP | 443 | HTTPS | TCP (QUIC: UDP) |
| 67 / 68 | DHCP servidor / cliente | UDP | 465 / 587 | SMTPS / submissão | TCP |
| 69 | TFTP | UDP | 514 | Syslog | UDP |
| 80 | HTTP | TCP | 520 | RIP | UDP |
| 110 / 995 | POP3 / POP3S | TCP | 3389 | RDP | TCP |
| 123 | NTP | UDP | 1194 | OpenVPN | UDP (ou TCP) |
| 135 | RPC (Microsoft) | TCP | 500 / 4500 | IKE / NAT-T (IPsec) | UDP |

Anexo B — Tabela de sub-redes IPv4

Consulta rápida

| Prefixo | Máscara | Endereços | Hosts úteis | Bloco (último octeto) |
|---|---|---|---|---|
| /16 | 255.255.0.0 | 65.536 | 65.534 | — |
| /17 | 255.255.128.0 | 32.768 | 32.766 | — |
| /18 | 255.255.192.0 | 16.384 | 16.382 | — |
| /19 | 255.255.224.0 | 8.192 | 8.190 | — |
| /20 | 255.255.240.0 | 4.096 | 4.094 | — |
| /21 | 255.255.248.0 | 2.048 | 2.046 | — |
| /22 | 255.255.252.0 | 1.024 | 1.022 | — |
| /23 | 255.255.254.0 | 512 | 510 | — |
| /24 | 255.255.255.0 | 256 | 254 | 256 |
| /25 | 255.255.255.128 | 128 | 126 | 128 |
| /26 | 255.255.255.192 | 64 | 62 | 64 |
| /27 | 255.255.255.224 | 32 | 30 | 32 |
| /28 | 255.255.255.240 | 16 | 14 | 16 |
| /29 | 255.255.255.248 | 8 | 6 | 8 |
| /30 | 255.255.255.252 | 4 | 2 | 4 |

Anexo C — Pegadinhas recorrentes nas questões

de Redes

Para revisar antes da prova

Redes de Computadores — apostila por assuntos do edital · página 30 de 32

1. Camadas trocadas: Física × Aplicação; roteamento na Aplicação; switch na Apresentação; "interpretação semântica" na Física.

2. Equipamentos: hub "inteligente"; switch "roteia entre redes"; roteador "comuta por MAC"; modem "gerencia IPs"; firewall como organizador de cabos.

3. TCP × UDP: UDP "confiável/ordenado"; TCP "não orientado a conexão"; controle de congestionamento no UDP.

4. Máscaras e blocos: /27 = 255.255.255.224 (32 endereços, 30 úteis); confirme o broadcast pelo bloco; /26 =.192; /28 =.240.

5. IPs privados × públicos: 10/8, 172.16/12 e 192.168/16 são privados; 8.8.8.0 e 1.1.1.0 não; 224/4 é multicast; 127 é loopback.

6. Classes: A 1–126; B 128–191; C 192–223; D 224–239. Octeto acima de 255 não existe.

7. Portas: HTTP 80, HTTPS 443, FTP 21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, POP3 110, IMAP 143, SNMP 161/162.

8. DNS × DHCP × NAT × Proxy × VPN: nome→IP; entrega IP; traduz endereço;

intermedia/filtra; túnel criptografado.

9. Fibras: monomodo = núcleo ~9 μm, longa distância; multimodo = 50/62,5 μm, curta distância; SC = conector de fibra; RJ-45 = cobre.

10. 568A × 568B: A começa em verde (BV–V–BL–A–BA–L–BM–M); B começa em laranja (BL–L– BV–A–BA–V–BM–M). Transmissão nos pinos 1-2; recepção nos pinos 3-6.

11. Wi-Fi: 6 = ax, 5 = ac, 4 = n; WEP fraco, WPA2 AES-CCMP, WPA3 SAE; beamforming concentra o sinal em direção específica.

12. Armazenamento: DAS (direto ao servidor), NAS (arquivos pela rede, NFS/SMB), SAN (rede dedicada, blocos, Fibre Channel de 5 níveis FC-0 a FC-4).

13. Nuvem: IaaS (infraestrutura), PaaS (plataforma), SaaS (software), DaaS (dados) e TaaS (testes).

14. Gerência: falhas × configuração × contabilização × desempenho × segurança; informação dinâmica (eventos), estática (configuração) e estatística (derivada).

15. Datacenter: Tier 1 básico, Tier 2 componentes redundantes, Tier 3 manutenção sem paradas, Tier 4 tolerante a falhas.

16. Proxy: cache compartilhado; proxy reverso fica do lado do servidor; VPN não substitui segmentação e controle de acesso.

Anexo D — Siglas úteis

Glossário

ACL lista de controle de acesso · AD Active Directory · AP ponto de acesso · ARP resolução de endereços · AS sistema autônomo · BGP roteamento entre ASs · BPDU unidade de dados do STP · CIDR endereçamento sem classes · CSMA/CD acesso com detecção de colisão · CSMA/CA com prevenção de colisão · DAS/NAS/SAN modelos de armazenamento · DHCP configuração dinâmica de hosts · DNS sistema de nomes · DSCP marcação do DiffServ · FQDN nome de domínio completo · GPO política de grupo · HSRP/VRRP/GLBP gateway redundante · ICMP mensagens de controle IP · IDS/IPS detecção/prevenção de intrusão · IPsec segurança do IP · LACP agregação de links · LDAP protocolo de diretório · MAC endereço físico · MIB base de informações de gerência · MTU maior unidade de transmissão · NAT/PAT tradução de endereços/portas · NTP sincronização de hora · OSPF estado de enlace · PoE energia pelo cabo de rede · QoS qualidade de serviço · RADIUS autenticação AAA · RIP vetor de distância · RSTP STP rápido · SLAAC autoconfiguração IPv6 · SNMP gerência de redes · SSID nome da rede Wi-Fi Redes de Computadores — apostila por assuntos do edital · página 31 de 32

· STP árvore de abrangência · TTL tempo de vida do pacote · VLAN LAN virtual · VPN rede privada virtual · WPA segurança Wi-Fi.

Redes de Computadores — apostila por assuntos do edital · página 32 de 32

