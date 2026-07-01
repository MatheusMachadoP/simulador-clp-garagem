// ============================================================
// Programas de Exemplo IL
// ============================================================

// Exemplo 1 — Portão de Garagem com Latch (Selo de Contato)
// Demonstra: latch por OR com saída própria, intertravamento, ANDN
// Comportamento idêntico ao exercício de Ladder do professor:
//   - Um clique em ABRIR/FECHAR mantém o motor até o fim de curso ou PARAR
//   - PARAR (N.F.) tem prioridade sobre tudo
//   - Intertravamento elétrico: motores não ligam simultaneamente
export const EXAMPLE_1 = `// EXEMPLO 1 - PORTAO DE GARAGEM COM LATCH (SELO DE CONTATO)
// Demonstra: latch por OR com saida propria, intertravamento, ANDN
// I0.0=ABRIR N.A.  I0.1=FECHAR N.A.  I0.2=PARAR N.F.
// I0.3=LS1-ABERTO(auto)  I0.4=LS2-FECHADO(auto)
// Q0.0=MOTOR-UP  Q0.1=MOTOR-DOWN
// Q0.2=LAMP-AJAR  Q0.3=LAMP-OPEN  Q0.4=LAMP-SHUT

// --- Motor UP (Abrir) com selo ---
// Ativa : botao ABRIR pressionado (I0.0)
// Mantem: saida Q0.0 em paralelo (selo — latch)
// Para  : PARAR acionado (I0.2=0 pois N.F.), LS1 atingido, ou intertravamento
LD I0.0
OR Q0.0
AND I0.2
ANDN I0.3
ANDN Q0.1
ST Q0.0

// --- Motor DOWN (Fechar) com selo ---
// Ativa : botao FECHAR pressionado (I0.1)
// Mantem: saida Q0.1 em paralelo (selo — latch)
// Para  : PARAR acionado (I0.2=0), LS2 atingido, ou intertravamento
LD I0.1
OR Q0.1
AND I0.2
ANDN I0.4
ANDN Q0.0
ST Q0.1

// --- Lamp AJAR: porta entreaberta (nem LS1 nem LS2) ---
LDN I0.3
ANDN I0.4
ST Q0.2

// --- Lamp OPEN: porta totalmente aberta (LS1 ativo) ---
LD I0.3
ST Q0.3

// --- Lamp SHUT: porta totalmente fechada (LS2 ativo) ---
LD I0.4
ST Q0.4
`;

// Exemplo 2 — Controle com Temporizadores (TON + TOF)
// TON T1: atraso de 3s antes de fechar (aviso antes de mover)
// TOF T2: lamp AJAR permanece acesa 2s após o motor parar
export const EXAMPLE_2 = `// EXEMPLO 2 - CONTROLE COM TEMPORIZADORES (TON e TOF)
// Demonstra: TON (on-delay) e TOF (off-delay)
// I0.0=ABRIR N.A.  I0.1=FECHAR N.A.  I0.2=PARAR N.F.
// I0.3=LS1-ABERTO(auto)  I0.4=LS2-FECHADO(auto)
// Q0.0=MOTOR-UP  Q0.1=MOTOR-DOWN
// Q0.2=LAMP-AJAR  Q0.3=LAMP-OPEN  Q0.4=LAMP-SHUT

// --- Latch M1 (abrir) e M2 (fechar) com SET/RESET ---
LD I0.0
ANDN M2
AND I0.2
SET M1

LD I0.1
ANDN M1
AND I0.2
SET M2

LD I0.3
RESET M1
LDN I0.2
RESET M1

LD I0.4
RESET M2
LDN I0.2
RESET M2

// --- TON T1: ao pressionar FECHAR, aguarda 3s antes de mover ---
// (30 x 100ms = 3 segundos de retardo na ativacao)
LD M2
TON T1,30

// Motor fechar so liga apos T1 completar (on-delay)
LD T1
ANDN I0.4
OUT Q0.1

// Motor abrir sem delay
LD M1
ANDN I0.3
OUT Q0.0

// --- TOF T2: lamp AJAR permanece 2s apos motores pararem ---
// (20 x 100ms = 2 segundos de retardo na desativacao)
LD Q0.0
OR Q0.1
TOF T2,20

// Lamp AJAR controlada pelo TOF (mantida por 2s apos parar)
LD T2
ANDN I0.3
ANDN I0.4
OUT Q0.2

// Lampadas de estado
LD I0.3
OUT Q0.3

LD I0.4
OUT Q0.4
`;

// Exemplo 3 — Controle com Contadores (CTU + CTD)
// CTU C1: conta aberturas completas (limite=5, bloqueia após 5 ciclos)
// CTD C2: contagem regressiva de fechamentos (preset=3, alarme ao zerar)
export const EXAMPLE_3 = `// EXEMPLO 3 - CONTROLE COM CONTADORES (CTU e CTD)
// Demonstra: CTU (contador progressivo) e CTD (contador regressivo)
// I0.0=ABRIR N.A.  I0.1=FECHAR N.A.  I0.2=PARAR N.F.
// I0.3=LS1-ABERTO(auto)  I0.4=LS2-FECHADO(auto)
// Q0.0=MOTOR-UP  Q0.1=MOTOR-DOWN
// Q0.2=LAMP-AJAR  Q0.3=LAMP-OPEN  Q0.4=LAMP-SHUT

// --- CTU C1: conta cada vez que a porta chega ao LS1 (aberta) ---
// Incrementa na borda de subida de I0.3 (preset=5)
LD I0.3
CTU C1,5

// --- CTD C2: contagem regressiva a cada fechamento completo ---
// Decrementa na borda de subida de I0.4 (preset=3)
// Quando C2 zera: indica manutencao necessaria
LD I0.4
CTD C2,3

// --- Latch M1 (abrir): bloqueado se C1 atingiu limite ---
// ANDN C1: se contador chegou ao limite (C1=1), impede nova abertura
LD I0.0
ANDN M2
AND I0.2
ANDN C1
SET M1

// --- Latch M2 (fechar): sempre permitido ate C2 zerar ---
LD I0.1
ANDN M1
AND I0.2
SET M2

// Reset latches nos fins de curso e PARAR
LD I0.3
RESET M1
LDN I0.2
RESET M1

LD I0.4
RESET M2
LDN I0.2
RESET M2

// Motores
LD M1
ANDN I0.3
OUT Q0.0

LD M2
ANDN I0.4
OUT Q0.1

// Lamp OPEN: LS1 ativo
LD I0.3
OUT Q0.3

// Lamp SHUT: LS2 ativo OU alarme de manutencao (C2 zerou)
LD I0.4
OR C2
OUT Q0.4

// Lamp AJAR: em movimento (nao nos fins de curso)
LDN I0.3
ANDN I0.4
AND Q0.0
OR Q0.1
OUT Q0.2

// Reset contadores: manter PARAR por 1s (LDN I0.2)
LDN I0.2
RST C1
LDN I0.2
RST C2
`;