import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProdutoApi } from '../../core/api/apis';
import { ApiError, Produto, ProdutoInput } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/ui.services';
import { arteProduto } from '../../core/util/product-art';

/** Cadastro e edição de produto da própria loja. */
@Component({
  selector: 'app-produto-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <a class="crumb" routerLink="/meus-produtos">‹ Voltar para meus produtos</a>
    <div class="page-h"><h1>{{ editando() ? 'Editar produto' : 'Novo produto' }}</h1></div>

    <section class="panel">
      <form class="f" (ngSubmit)="salvar()">
        <div class="fld">
          <label for="nome">Nome</label>
          <input id="nome" name="nome" type="text" maxlength="80" [(ngModel)]="nome" />
        </div>
        <div class="fld">
          <label for="descricao">Descrição</label>
          <textarea id="descricao" name="descricao" maxlength="400" [(ngModel)]="descricao"></textarea>
        </div>
        <div class="two-f">
          <div class="fld">
            <label for="preco">Preço (R$)</label>
            <input id="preco" name="preco" type="text" inputmode="decimal" placeholder="0,00" [(ngModel)]="preco" />
          </div>
          <div class="fld">
            <label for="estoque">Estoque</label>
            <input id="estoque" name="estoque" type="number" min="0" step="1" placeholder="0" [(ngModel)]="estoque" />
          </div>
        </div>

        <fieldset class="fld">
          <legend>Imagem (URL)</legend>
          <input id="url" name="url" type="text" placeholder="https://exemplo.com/imagem.jpg ou /produtos/camiseta.png" [(ngModel)]="url" (ngModelChange)="urlMudou()" />
          <div class="hint">Sem imagem, uma ilustração padrão é usada.</div>
          <div class="preview"><img [src]="previa()" alt="Pré-visualização da imagem" (error)="previaFalhou()" /></div>
        </fieldset>

        @if (erros().length) {
          <div class="note bad" role="alert">
            <ul style="margin: 0; padding-left: 18px">
              @for (e of erros(); track e) {
                <li>{{ e }}</li>
              }
            </ul>
          </div>
        }

        <div class="acts">
          <button type="submit" class="btn cta" [disabled]="salvando()">Salvar produto</button>
          <a class="btn" routerLink="/meus-produtos">Cancelar</a>
        </div>
      </form>
    </section>
  `,
})
export class ProdutoFormComponent implements OnInit {
  private readonly api = inject(ProdutoApi);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private produtoId: number | null = null;
  readonly editando = signal(false);
  readonly erros = signal<string[]>([]);
  readonly salvando = signal(false);

  nome = '';
  descricao = '';
  preco = '';
  estoque: number | null = null;
  url = '';

  private readonly previaQuebrada = signal(false);

  /** Método (não computed): depende de campos do formulário que não são signals. */
  previa(): string {
    const endereco = this.url.trim();
    const candidata = this.previaQuebrada() || !endereco ? null : endereco;
    return candidata ?? arteProduto(this.nome || 'produto');
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.produtoId = Number(id);
    this.editando.set(true);
    this.api.buscar(this.produtoId).subscribe({
      next: (p) => this.preencher(p),
      error: (e: ApiError) => {
        this.toast.erro(e.message);
        this.router.navigateByUrl('/meus-produtos');
      },
    });
  }

  urlMudou(): void {
    this.previaQuebrada.set(false);
  }

  previaFalhou(): void {
    this.previaQuebrada.set(true);
  }

  salvar(): void {
    const usuario = this.auth.usuario();
    if (!usuario) return;

    const preco = Number(this.preco.replace(/\./g, '').replace(',', '.'));
    const estoque = this.estoque;
    const erros: string[] = [];
    if (this.nome.trim().length < 2) erros.push('Informe o nome do produto.');
    if (!this.descricao.trim()) erros.push('Informe a descrição.');
    if (!(preco > 0)) erros.push('Informe um preço maior que zero.');
    if (estoque === null || !Number.isInteger(estoque) || estoque < 0) {
      erros.push('O estoque deve ser um número inteiro, zero ou maior.');
    }
    if (this.url.trim() && !/^(https?:\/\/|\/)/i.test(this.url.trim())) {
      erros.push('O endereço da imagem deve começar com http://, https:// ou /.');
    }
    this.erros.set(erros);
    if (erros.length || estoque === null) return;

    const dados: ProdutoInput = {
      nome: this.nome.trim(),
      descricao: this.descricao.trim(),
      preco,
      estoque,
      imagemUrl: this.url.trim() || null,
    };

    this.salvando.set(true);
    const chamada =
      this.produtoId === null ? this.api.criar(usuario.id, dados) : this.api.atualizar(this.produtoId, dados);
    chamada.subscribe({
      next: () => {
        this.toast.ok(
          this.produtoId === null
            ? 'Produto cadastrado.'
            : 'Produto atualizado. Pedidos antigos mantêm o preço da compra.',
        );
        this.router.navigateByUrl('/meus-produtos');
      },
      error: (e: ApiError) => {
        this.erros.set(e.detalhes.length ? e.detalhes : [e.message]);
        this.salvando.set(false);
      },
    });
  }

  private preencher(p: Produto): void {
    this.nome = p.nome;
    this.descricao = p.descricao;
    this.preco = String(p.preco).replace('.', ',');
    this.estoque = p.estoque;
    this.url = p.imagemUrl ?? '';
  }
}
