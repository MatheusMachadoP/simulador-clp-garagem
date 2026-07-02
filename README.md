# Simulador de CLP — Portão de Garagem

**Simulador de Controlador Lógico Programável (CLP) com Interface Interativa e Linguagem de Lista de Instrução (IL).**

## Demonstração em Vídeo

[![Simulador - CLP - Portão de Garagem](https://img.youtube.com/vi/yTngIUnUb4c/0.jpg)](https://www.youtube.com/watch?v=yTngIUnUb4c)

[Simulador - CLP - Portão de Garagem](https://www.youtube.com/watch?v=yTngIUnUb4c)

Este projeto foi desenvolvido como trabalho da disciplina de Controladores Lógicos Programáveis do curso de Engenharia de Controle e Automação no IFTM (Instituto Federal do Triângulo Mineiro) - Campus Uberaba.

## Visão Geral

O projeto consiste no desenvolvimento de um simulador de Controlador Lógico Programável (CLP) em ambiente computacional. Possui uma interface gráfica interativa para manipulação das entradas e saídas do processo industrial de um **Portão de Garagem (Door Simulator)**.

O simulador reproduz o comportamento real de um CLP convencional:
- Segue o ciclo de varredura padrão (Leitura de entradas -> Processamento -> Atualização de saídas).
- Permite ao usuário escrever programas na **Linguagem de Lista de Instrução (IL — Instruction List)**.

## Funcionalidades

- **Editor de Programa IL**: Crie seu código utilizando instruções reais de CLP (LD, ST, AND, OR, TON, TOF, CTU, CTD, com suporte a negação).
- **Painel de I/O Interativo**: Simula os sensores, botões e atuadores de um portão de garagem real.
- **Data Table**: Monitoramento em tempo real do estado atual das entradas (I0.0 a I1.7), saídas (Q0.0 a Q1.7), memórias auxiliares (M1 a M32), temporizadores (T1 a T32) e contadores (C1 a C32).
- **Modos de Operação**: PROGRAM (edição), STOP (parada) e RUN (execução).

## Tecnologias Utilizadas

- **Frontend**: React, TypeScript, Vite
- **Desktop/Empacotamento**: Electron, electron-builder
- **Linter**: Oxlint

## Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado.

### Instalação

Clone o repositório e instale as dependências:

```bash
# Instalar dependências
npm install
```

### Rodando o Simulador

Para rodar em ambiente de desenvolvimento (com hot-reload):

```bash
# Web
npm run dev

# Electron
npm run electron:dev
```

### Gerando o Executável (Windows)

Para compilar e gerar um instalador/executável (.exe) para Windows:

```bash
npm run electron:build
# ou
npm run dist
```
O executável gerado será salvo na pasta `release`.

## Desenvolvedores

- Matheus Machado
- Pedro Henrique Guerra
- Pedro Henrique Joca
- Viviane Mengue
