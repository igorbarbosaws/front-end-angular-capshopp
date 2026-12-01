import { throwError } from 'rxjs';
import { ApiError, Pedido } from '../models';
import { PedidoRegistro } from './mock-database';

/**
 * Funções de apoio das implementações simuladas. As implementações aplicam no
 * navegador as MESMAS regras que o back-end deve aplicar (PDF Revisão 3.0).
 */

export const clonar = <T>(valor: T): T => JSON.parse(JSON.stringify(valor)) as T;
export const erro = (mensagem: string, status: number, detalhes: string[] = []) =>
  throwError(() => new ApiError(mensagem, detalhes, status));
export const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const publico = (p: PedidoRegistro): Pedido => {
  const { estoqueReposto: _ignorado, ...pedido } = p;
  return clonar(pedido);
};
