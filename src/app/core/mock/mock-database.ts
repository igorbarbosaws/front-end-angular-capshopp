import { Injectable } from '@angular/core';
import { Pedido, Produto, Usuario } from '../models';

/**
 * Base de demonstração, guardada no localStorage do navegador, com os mesmos
 * dados iniciais (seed) do back-end. Aplica no navegador as mesmas regras da API.
 */

export interface UsuarioRegistro extends Usuario {
  senha: string;
}

export interface PedidoRegistro extends Pedido {
  /** Garante que o cancelamento devolve o estoque exatamente uma vez. */
  estoqueReposto: boolean;
}

interface Estado {
  seq: { produto: number; pedido: number };
  produtos: Produto[];
  pedidos: PedidoRegistro[];
}

const CHAVE = 'capshopp-mock-db-v4';

/** Os cinco usuários do seed do back-end (data.sql). Senha de todos: 12345. */
const USUARIOS: UsuarioRegistro[] = [
  { id: 1, nome: 'Administrador CapShopp', email: 'admin@teste.com', senha: '12345', perfil: 'ADMIN' },
  { id: 2, nome: 'Loja 1', email: 'loja1@teste.com', senha: '12345', perfil: 'LOJISTA' },
  { id: 3, nome: 'Loja 2', email: 'loja2@teste.com', senha: '12345', perfil: 'LOJISTA' },
  { id: 4, nome: 'Cliente 1', email: 'cliente1@teste.com', senha: '12345', perfil: 'CLIENTE' },
  { id: 5, nome: 'Cliente 2', email: 'cliente2@teste.com', senha: '12345', perfil: 'CLIENTE' },
];

function semente(): Estado {
  return {
    seq: { produto: 5, pedido: 1 },
    pedidos: [],
    // Os quatro produtos do seed do back-end, dois por loja.
    produtos: [
      { id: 1, lojaId: 2, lojaNome: 'Loja 1', nome: 'Camiseta', descricao: 'Camiseta de exemplo', preco: 59.9, estoque: 15,
        imagemUrl: 'https://example.com/camiseta.jpg', ativo: true },
      { id: 2, lojaId: 2, lojaNome: 'Loja 1', nome: 'Mochila', descricao: 'Mochila de exemplo', preco: 129.9, estoque: 8,
        imagemUrl: 'https://example.com/mochila.jpg', ativo: true },
      { id: 3, lojaId: 3, lojaNome: 'Loja 2', nome: 'Mouse', descricao: 'Mouse de exemplo', preco: 79.9, estoque: 10,
        imagemUrl: 'https://example.com/mouse.jpg', ativo: true },
      { id: 4, lojaId: 3, lojaNome: 'Loja 2', nome: 'Teclado', descricao: 'Teclado de exemplo', preco: 149.9, estoque: 5,
        imagemUrl: 'https://example.com/teclado.jpg', ativo: true },
    ],
  };
}

@Injectable({ providedIn: 'root' })
export class MockDatabase {
  readonly usuarios: UsuarioRegistro[] = USUARIOS;
  estado: Estado = this.ler() ?? semente();

  salvar(): void {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(this.estado));
    } catch {
      // Sem localStorage (ou cheio): o protótipo continua só em memória.
    }
  }

  /** Volta aos quatro produtos iniciais e apaga pedidos e carrinhos. */
  restaurar(): void {
    this.estado = semente();
    try {
      localStorage.removeItem(CHAVE);
      Object.keys(localStorage)
        .filter((k) => k.startsWith('capshopp-cart-'))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignorado
    }
  }

  private ler(): Estado | null {
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? (JSON.parse(bruto) as Estado) : null;
    } catch {
      return null;
    }
  }
}
