import Header from "../../components/layout/Header";

function DashboardBase() {
  return (
<div className="dashboard-shell">
      <Header />

      <main className="dashboard-content">
        <div className="dashboard-stack">
          <section className="dashboard-panel">
            <div className="dashboard-panel__header">
              <div>
                <div className="dashboard-panel__title">Bem-vindo ao SID-A</div>
                <p className="dashboard-helper-text">Sua conta ainda não possui vínculos operacionais.</p>
              </div>
            </div>

            <div className="dashboard-panel__body">
              <div className="dashboard-empty-alert">
                Tente novamente mais tarde ou entre em contato com o Administrador para concluir sua configuração.
              </div>
            </div>
          </section>

          <section className="dashboard-section">
            <div className="dashboard-section__header">
              <div className="dashboard-section__title">Status da conta</div>
            </div>

            <div className="dashboard-section__body">
              <div className="dashboard-grid">
                <article className="dashboard-card">
                  <div className="dashboard-card__title">Embarcação</div>
                  <div className="dashboard-card__meta">Sem embarcação vinculada.</div>
                </article>
                <article className="dashboard-card">
                  <div className="dashboard-card__title">Viagem</div>
                  <div className="dashboard-card__meta">Sem viagem vinculada.</div>
                </article>
                <article className="dashboard-card">
                  <div className="dashboard-card__title">Encomenda</div>
                  <div className="dashboard-card__meta">Sem encomenda vinculada.</div>
                </article>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default DashboardBase;
