import { APP_CONFIG } from '../config';

/** Todos os endereços da API do back-end ficam neste arquivo. */
const base = () => APP_CONFIG.apiBaseUrl;

export const URLS = {
  // Autenticação
  login: () => `${base()}/auth/login`,

  // Administração
  dashboard: () => `${base()}/admin/dashboard`,

  // Produtos
  catalogo: () => `${base()}/catalogo`, // GET ?nome=
  produtos: () => `${base()}/produtos`, // GET ?lojistaId=, POST
  produto: (id: number) => `${base()}/produtos/${id}`, // GET, PUT, DELETE
  produtoDesativar: (id: number) => `${base()}/produtos/${id}/desativar`, // PATCH

  // Pedidos
  compras: () => `${base()}/compras`, // POST
  pedidos: () => `${base()}/pedidos`, // GET ?clienteId= ou ?lojistaId=
  pedido: (id: number) => `${base()}/pedidos/${id}`, // GET
  pedidoConcluir: (id: number) => `${base()}/pedidos/${id}/concluir`, // PATCH
  pedidoCancelar: (id: number) => `${base()}/pedidos/${id}/cancelar`, // PATCH
};
