import { APP_CONFIG } from '../config';
import { ItemPedido, LojaResumo, Pedido, Produto, Usuario } from '../models';
import { ContaDto, ItemPedidoDto, LojaDto, PedidoDto, ProdutoDto } from './dto';

/**
 * Converte o JSON do back-end (dto.ts) nos modelos usados pelas telas
 * (core/models.ts). Se o back-end mudar um nome de campo, o ajuste é aqui.
 */

function origemDaApi(): string {
  try {
    return new URL(APP_CONFIG.apiBaseUrl, window.location.origin).origin;
  } catch {
    return '';
  }
}

/** Imagem pode vir como URL completa, caminho do próprio site ("/produtos/x.png"), caminho da API ("/api/imagens/x.png") ou só "x.png". */
export function urlImagem(imagem: string | null | undefined): string | null {
  const valor = imagem?.trim();
  if (!valor) return null;
  if (/^(https?:|data:)/i.test(valor)) return valor;
  if (valor.startsWith('/api/')) return `${origemDaApi()}${valor}`;
  if (valor.startsWith('/')) return valor;
  return `${APP_CONFIG.apiBaseUrl}/imagens/${valor}`;
}

/** Imagens do próprio site (public/produtos) para os produtos do seed da API. */
const IMAGENS_DO_SITE: Record<string, string> = {
  camiseta: '/produtos/camiseta.png',
  mochila: '/produtos/mochila.png',
  mouse: '/produtos/mouse.png',
  teclado: '/produtos/teclado.png',
};

/**
 * A API guarda a imagem como texto. O seed usa endereços de exemplo (example.com),
 * que não abrem: nesse caso usamos a imagem do site com o nome do produto.
 */
export function imagemDoProduto(nome: string, imagem: string | null | undefined): string | null {
  const url = urlImagem(imagem);
  if (url && !/^https?:\/\/([^/]+\.)?example\.com(\/|$)/i.test(url)) return url;
  const chave = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  return IMAGENS_DO_SITE[chave] ?? null;
}

function paraIso(valor: string | number | undefined): string {
  if (valor === undefined) return '';
  return typeof valor === 'number' ? new Date(valor).toISOString() : valor;
}

export function paraUsuario(dto: ContaDto): Usuario {
  return { id: dto.id, nome: dto.nome, email: dto.email, perfil: dto.perfil };
}

export function paraLoja(dto: LojaDto): LojaResumo {
  return { ...paraUsuario(dto), quantidadeProdutos: dto.quantidadeProdutos ?? null };
}

export function paraProduto(dto: ProdutoDto): Produto {
  return {
    id: dto.id,
    lojaId: dto.lojistaId,
    // A API envia só o id da loja; mostramos "Loja <id>" (o nome da conta de lojista).
    lojaNome: dto.lojaNome ?? dto.nomeLoja ?? dto.loja ?? `Loja ${dto.lojistaId}`,
    nome: dto.nome,
    descricao: dto.descricao ?? '',
    preco: Number(dto.preco),
    estoque: dto.estoque,
    imagemUrl: imagemDoProduto(dto.nome, dto.imagem),
    ativo: dto.ativo,
  };
}

function paraItem(dto: ItemPedidoDto): ItemPedido {
  return {
    produtoId: dto.produtoId,
    nomeProduto: dto.nomeProduto ?? dto.nome ?? `Produto ${dto.produtoId}`,
    precoUnitario: Number(dto.precoUnitario),
    quantidade: dto.quantidade,
    imagemUrl: imagemDoProduto(dto.nomeProduto ?? dto.nome ?? '', dto.imagem),
  };
}

export function paraPedido(dto: PedidoDto): Pedido {
  const clienteId = dto.clienteId ?? 0;
  const lojaId = dto.lojistaId ?? 0;
  return {
    id: dto.id,
    clienteId,
    clienteNome: dto.clienteNome ?? dto.cliente ?? `Cliente ${clienteId}`,
    lojaId,
    lojaNome: dto.lojaNome ?? dto.loja ?? `Loja ${lojaId}`,
    status: dto.status,
    criadoEm: paraIso(dto.criadoEm ?? dto.data),
    itens: (dto.itens ?? []).map(paraItem),
    total: Number(dto.total),
  };
}
