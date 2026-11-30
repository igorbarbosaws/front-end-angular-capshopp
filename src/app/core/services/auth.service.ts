import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthApi } from '../api/apis';
import { Usuario } from '../models';

const CHAVE = 'capshopp-sessao-v2';

/**
 * Sessão do usuário. O login é didático (sem Spring Security nem token):
 * guardamos no navegador a conta e o perfil devolvidos pelo back-end.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(AuthApi);
  private readonly router = inject(Router);

  private readonly _usuario = signal<Usuario | null>(this.restaurar());
  readonly usuario = this._usuario.asReadonly();
  readonly perfil = computed(() => this._usuario()?.perfil ?? null);

  login(email: string, senha: string): Observable<Usuario> {
    return this.api.login(email, senha).pipe(
      tap((usuario) => this.guardar(usuario)),
    );
  }

  logout(): void {
    this.limpar();
  }

  /** Chamado quando a API responde 401 fora do login: encerra a sessão guardada. */
  sessaoExpirada(): void {
    if (!this._usuario()) return;
    this.limpar();
    this.router.navigateByUrl('/login');
  }

  /** Tela inicial de cada perfil. */
  rotaInicial(): string {
    switch (this._usuario()?.perfil) {
      case 'CLIENTE':
        return '/catalogo';
      case 'LOJISTA':
        return '/meus-produtos';
      case 'ADMIN':
        return '/dashboard';
      default:
        return '/login';
    }
  }

  private guardar(usuario: Usuario): void {
    this._usuario.set(usuario);
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify(usuario));
    } catch {
      // sessão só em memória
    }
  }

  private limpar(): void {
    this._usuario.set(null);
    try {
      sessionStorage.removeItem(CHAVE);
    } catch {
      // ignorado
    }
  }

  private restaurar(): Usuario | null {
    try {
      const bruto = sessionStorage.getItem(CHAVE);
      return bruto ? (JSON.parse(bruto) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
