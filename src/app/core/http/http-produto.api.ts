import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { ProdutoApi } from '../api/apis';
import { ApiError, Produto, ProdutoInput } from '../models';
import { AuthService } from '../services/auth.service';
import { URLS } from './api-urls';
import { ProdutoDto } from './dto';
import { paraProduto } from './mappers';

/**
 * Produtos no back-end Spring Boot. Pontos do contrato da API:
 *  - o lojista é informado pelo corpo (lojistaId), não por sessão;
 *  - a imagem é só uma URL de texto (campo "imagem"); não há upload de arquivo;
 *  - o produto pode ser desativado, mas a API não tem rota para reativá-lo.
 */
@Injectable()
export class HttpProdutoApi extends ProdutoApi {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  listarAtivos(busca = ''): Observable<Produto[]> {
    let params = new HttpParams();
    if (busca.trim()) params = params.set('nome', busca.trim());
    return this.http.get<ProdutoDto[]>(URLS.catalogo(), { params }).pipe(map((lista) => lista.map(paraProduto)));
  }

  buscar(id: number): Observable<Produto> {
    return this.http.get<ProdutoDto>(URLS.produto(id)).pipe(map(paraProduto));
  }

  /** Produtos da loja, ativos e desativados. */
  listarDaLoja(lojaId: number): Observable<Produto[]> {
    const params = new HttpParams().set('lojistaId', lojaId);
    return this.http.get<ProdutoDto[]>(URLS.produtos(), { params }).pipe(map((lista) => lista.map(paraProduto)));
  }

  criar(lojaId: number, dados: ProdutoInput): Observable<Produto> {
    return this.http.post<ProdutoDto>(URLS.produtos(), this.corpo(dados, lojaId)).pipe(map(paraProduto));
  }

  atualizar(id: number, dados: ProdutoInput): Observable<Produto> {
    return this.http
      .put<ProdutoDto>(URLS.produto(id), this.corpo(dados, this.auth.usuario()?.id))
      .pipe(map(paraProduto));
  }

  alterarAtivo(id: number, ativo: boolean): Observable<Produto> {
    if (ativo) {
      return throwError(() => new ApiError('A API não permite reativar produtos. Cadastre o produto novamente.'));
    }
    return this.http.patch<ProdutoDto>(URLS.produtoDesativar(id), null).pipe(map(paraProduto));
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(URLS.produto(id));
  }

  private corpo(dados: ProdutoInput, lojistaId: number | undefined): object {
    return {
      lojistaId,
      nome: dados.nome,
      descricao: dados.descricao,
      preco: dados.preco,
      estoque: dados.estoque,
      imagem: dados.imagemUrl,
    };
  }
}
