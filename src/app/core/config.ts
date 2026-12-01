export interface AppConfig {
  /**
   * false = chama a API do back-end Spring Boot (core/http). É o modo do site publicado.
   * true  = base de demonstração no navegador (core/mock), sem back-end, para desenvolvimento offline.
   */
  useMock: boolean;
  /**
   * Endereço base da API. Com "/api", as chamadas passam pelo mesmo endereço do site:
   * no desenvolvimento, o proxy do Angular (proxy.conf.json) as encaminha ao Spring Boot;
   * no Netlify, o redirecionamento de /api/* (netlify.toml) as encaminha ao back-end no Render.
   */
  apiBaseUrl: string;
}

export const APP_CONFIG: AppConfig = {
  useMock: false,
  apiBaseUrl: '/api',
};
