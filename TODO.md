# TODO - Implementar regra de cancelamento de encomendas e status pendente

- [x] Remover opção de status "cancelada" do select de encomendas no DashboardAdmin (frontend).
- [x] Impedir no backend (PUT /encomendas/{id}) que o status "cancelada" seja aceito (retornar 400).
- [x] Ao atualizar viagem para status "cancelada" (backend), desvincular encomendas da viagem e setar `status="pendente"`.

- [ ] Rodar testes/linters e validar manualmente no DashboardAdmin.
