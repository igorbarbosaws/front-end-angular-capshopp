import { PerfilUsuario, StatusPedido } from '../models';

/**
 * Formato das respostas JSON do back-end (ContaResponse, ProdutoResponse,
 * PedidoResponse e o mapa do dashboard). mappers.ts converte esses objetos nos
 * modelos usados pelas telas.
 */

export interface ContaDto {
  id: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
}

export interface LojaDto extends ContaDto {
  /** A API não informa; a coluna aparece com "—". */
  quantidadeProdutos?: number | null;
}

export interface ProdutoDto {
  id: number;
  lojistaId: number;
  nome: string;
  descricao?: string | null;
  preco: number;
  estoque: number;
  /** URL externa, caminho "/api/imagens/..." ou só o nome do arquivo. */
  imagem?: string | null;
  ativo: boolean;
  /** A API envia só lojistaId; estes nomes são opcionais. */
  lojaNome?: string | null;
  nomeLoja?: string | null;
  loja?: string | null;
}

export interface ItemPedidoDto {
  id?: number;
  produtoId: number;
  /** Nome do produto no momento da compra. */
  nomeProduto?: string;
  nome?: string;
  quantidade: number;
  precoUnitario: number;
  subtotal?: number;
  /** Opcional: a API não envia a imagem do item. */
  imagem?: string | null;
}

export interface PedidoDto {
  id: number;
  status: StatusPedido;
  total: number;
  /** Data de criação (a API envia criadoEm em formato ISO). */
  criadoEm?: string | number;
  data?: string | number;
  clienteId?: number;
  lojistaId?: number;
  /** Nomes opcionais: a API envia só os ids; as telas mostram "Loja <id>" e "Cliente <id>". */
  cliente?: string;
  clienteNome?: string;
  loja?: string;
  lojaNome?: string;
  /** Itens do pedido (a API os envia nas listas e no detalhe). */
  itens?: ItemPedidoDto[];
}

export interface DashboardDto {
  lojas: number;
  clientes: number;
  produtos: number;
  contas: number;
  listaLojas: LojaDto[];
  listaClientes: ContaDto[];
}
