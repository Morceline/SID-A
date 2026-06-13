# Frontend (Web PWA)

<!--
  Este README é pra guiar quem vai clonar o repo e subir o frontend localmente.
-->

Interface do sistema para visualização das embarcações.

## O que tem aqui

- Páginas React (Login, Dashboard, Perfil, Configurações etc.)
- Theme (dark/light)
- Integração com API do backend via Axios
- Mapa com Leaflet (quando usado na parte de visualização de rotas)

## Instalar e rodar (pra clonar e testar)

### Pré-requisitos

- Node.js (recomendado: versão compatível com o `react-scripts` do projeto)

### Passo a passo

1. Entrar na pasta do frontend:

   ```bash
   cd frontend/sida-frontend
   ```

2. Instalar dependências:

   ```bash
   npm install
   ```

3. Subir o dev server:

   ```bash
   npm start
   ```

4. Abrir no navegador (normalmente):

- http://localhost:3000

## Observações importantes

- O frontend usa como base URL `http://localhost:8000` (ajuste se seu backend estiver em outra porta).
- Pra login, o fluxo depende de JWT salvo no `localStorage`.

## Tecnologia prevista

- React
- Leaflet (mapas)
