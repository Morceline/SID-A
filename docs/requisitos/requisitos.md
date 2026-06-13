# Requisitos do Sistema

Esta seção apresenta a especificação detalhada dos requisitos que norteiam o desenvolvimento do sistema de monitoring fluvial (SID-A).

A definição desses itens é crucial pra garantir que a solução responda direitinho aos desafios de **conectividade intermitente** e **isolamento geográfico** da região amazônica. Pra ficar mais fácil de acompanhar, os requisitos foram separados em:

- **Regras de Negócio (RN)**
- **Requisitos Funcionais (RF)**
- **Requisitos Não Funcionais (RNF)**

## 3.1. Regras de Negócio (RN)

As regras de negócio definem premissas e restrições do domínio que o sistema precisa respeitar pra manter a integridade dos processos logísticos.

No contexto do SID-A, elas focam em **unicidade do rastreamento** e **resiliência da informação**, garantindo que o histórico de navegação continue consistente mesmo quando ficar um tempo grande offline.

- **RN01 – Unicidade de Viagem:** Uma encomenda deve estar vinculada a apenas uma viagem ativa por vez para evitar duplicidade de rastreamento.
- **RN02 – Hierarquia de Dados:** Toda viagem deve estar obrigatoriamente associada a uma embarcação previamente cadastrada no sistema.
- **RN03 – Temporalidade Geográfica:** Uma embarcação pode possuir múltiplas posições ao longo do tempo, mas cada registro deve ser único e ordenado por timestamp.
- **RN04 – Prioridade de Armazenamento:** O sistema deve priorizar armazenamento local (offline) em detrimento de tentativas contínuas de conexão em áreas com sinal fraco, visando economia de energia.
- **RN05 – Integridade de Sincronização:** Dados coletados no dispositivo embarcado jamais podem ser descartados antes da confirmação de recebimento (ACK) enviada pelo servidor central após a reconexão.

## 3.2. Requisitos Funcionais (RF)

Requisitos funcionais descrevem o que o sistema precisa fazer, na prática, pra atender os perfis envolvidos na cadeia logística (administrador, barqueiro, varejista e cliente final).

Esses requisitos assumem que nem sempre haverá atualização em tempo real por limitações geográficas. Mesmo assim, o sistema precisa oferecer registro de eventos, georreferenciamento e reconstrução de rotas pra dar visibilidade real na interface web.

- **RF01 – Registro de Eventos Logísticos:** Permitir registro manual ou automático de eventos (início da viagem, paradas intermediárias e entrega final).
- **RF02 – Georreferenciamento Automático:** Associar coordenadas GPS e horários precisos a cada evento registrado (ou mudança de estado da carga).
- **RF03 – Sincronização Assíncrona:** O dispositivo deve transmitir os dados acumulados automaticamente ao servidor quando a rede for restabelecida.
- **RF04 – Painel de Monitoramento Interativo:** Disponibilizar interface geográfica para visualizar histórico de rotas e última posição conhecida.
- **RF05 – Cálculo de ETA (Estimativa de Chegada):** Estimar tempo de chegada com base na velocidade média registrada em viagens anteriores e na distância restante.
- **RF06 – Sistema de Alertas:** Identificar e notificar comportamentos anômalos (ex.: desvios injustificados e paradas excessivamente prolongadas).
- **RF07 – Cadastro e Vinculação de Usuários:** Administradores cadastram/edidam/vinculam usuários aos perfis e associam a viagens/embarcações/encomendas.
- **RF08 – Gerenciamento de Viagens:** Administradores criam/atualizam/acompanharem/finalizam viagens definindo origem, destino, embarcação responsável e usuários vinculados.
- **RF09 – Gerenciamento de Embarcações:** Permitir cadastro e gerenciamento de micro-embarcações (identificação, capacidade, disponibilidade e vínculos).
- **RF10 – Gerenciamento de Encomendas:** Permitir cadastro/atualização/acompanhamento de encomendas (origem, destino, status, data prevista de entrega e viagem associada).
- **RF11 – Alertas Operacionais Manuais:** Barqueiros registram alertas durante a viagem (desvio de rota, atraso, pausa operacional e ocorrência personalizada).
- **RF12 – Rastreamento de Encomendas:** Clientes acompanham status atualizado, localização da viagem, ETA e alertas relacionados à própria encomenda.
- **RF13 – Geração de Relatórios:** Permitir gerar relatórios em PDF com informações operacionais (viagens, embarcações, encomendas, usuários e alertas).
- **RF14 – Recuperação de Senha:** Usuários recuperam o acesso via redefinição de senha por e-mail previamente cadastrado.
- **RF15 – Personalização da Interface:** Permitir escolha de tema claro/escuro e imagens de fundo disponibilizadas pelo sistema.
- **RF16 – Gerenciamento de Perfil:** Usuários visualizam e atualizam dados básicos do perfil respeitando permissões por tipo de usuário.

## 3.3. Requisitos Não Funcionais (RNF)

Requisitos não funcionais definem critérios de qualidade e restrições tecnológicas que garantem viabilidade, segurança, democratização e desempenho do sistema.

Eles são especialmente importantes num cenário de recursos limitados: o sistema precisa ser confiável offline, barato de manter e utilizável no mundo real (com celulares e rede instável).

### 3.3.1. Desempenho, Disponibilidade e Segurança

- **RNF01 – Tolerância a Desconexões:** Operar robustamente sob DTN, garantindo funcionamento offline.
- **RNF02 – Persistência e Resiliência:** Garantir integridade dos dados no hardware embarcado mesmo com falha de energia ou reinicialização inesperada.
- **RNF03 – Segurança e Privacidade:** Implementar controle de acesso granular para garantir que varejistas e clientes vejam apenas dados pertinentes às suas cargas.

### 3.3.2. Usabilidade, Escalabilidade e Custo

- **RNF04 – Interface Leve (PWA):** Implementar como Progressive Web App (PWA) pra rodar bem e gastar poucos recursos.
- **RNF05 – Soberania Tecnológica:** Priorizar tecnologias open-source pra reduzir custo e facilitar evolução colaborativa.
- **RNF06 – Escalabilidade de Análise:** Estrutura modular pronta pra integrar modelos de aprendizado de máquina futuramente (análises preditivas).
