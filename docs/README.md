# Documentação técnica

Para rodar o projeto, comece pelo [README](../README.md). Para contribuir, leia o [CONTRIBUTING](../CONTRIBUTING.md).

| Documento                          | Para quê                                                                            |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| [architecture.md](architecture.md) | Camadas, fluxo de uma requisição, renderização e onde cada coisa mora               |
| [data-model.md](data-model.md)     | Tabelas, invariantes garantidas pelo banco, o que apagar causa, como mudar o schema |
| [security.md](security.md)         | O que protegemos, os controles e as lacunas conhecidas                              |
| [testing.md](testing.md)           | Estratégia de testes, o que testar e o checklist antes de uma release               |
| [operations.md](operations.md)     | Variáveis, deploy, rollback, backup e tarefas do dia a dia                          |
| [tech-debt.md](tech-debt.md)       | Lacunas e próximos passos, priorizados                                              |
| [adr/](adr/README.md)              | Por que as principais decisões foram tomadas                                        |

Mantenha a documentação junto com o código: o PR que muda um comportamento descrito aqui atualiza o documento no mesmo PR.
