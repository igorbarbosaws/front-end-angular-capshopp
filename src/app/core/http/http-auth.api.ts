import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AuthApi } from '../api/apis';
import { Usuario } from '../models';
import { URLS } from './api-urls';
import { ContaDto } from './dto';
import { paraUsuario } from './mappers';

/** Login no back-end Spring Boot (POST /auth/login). A API devolve a conta e o perfil; não há sessão nem token. */
@Injectable()
export class HttpAuthApi extends AuthApi {
  private readonly http = inject(HttpClient);

  login(email: string, senha: string): Observable<Usuario> {
    return this.http.post<ContaDto>(URLS.login(), { email, senha }).pipe(map(paraUsuario));
  }
}
