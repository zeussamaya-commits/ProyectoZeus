# AGENTS.md — SanviPop (cliente TypeScript)

Guía para agentes de IA que trabajen en este proyecto. Describe la estructura, el estilo de código que ya sigue el proyecto y las buenas prácticas que hay que mantener. **Antes de escribir código nuevo, lee un archivo parecido ya existente y sigue el mismo patrón.**

## Proyecto

- Cliente web multipágina de SanviPop (compraventa de segunda mano), hecho con **TypeScript + Vite** (sin frameworks).
- Estilos con **Bootstrap 5** y **bootstrap-icons** (importados desde `style.css`); mapas con **OpenLayers** (`ol`) a través de `MapService`.
- Los servicios web (NestJS) se ejecutan aparte en `http://localhost:3000` (constante `SERVER` en `src/constants.ts`). Su documentación está en el `README.md` del repositorio `sanvipop-services`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm start` | Servidor de desarrollo Vite (antes ejecuta `prestart`: formato + ESLint) |
| `npm run format` | Prettier sobre `src/**/*.ts` |
| `npm test` | ESLint sobre `src` |
| `npm run build` | `tsc && vite build` → genera `dist/` |

Una tarea no está terminada hasta que `npx tsc --noEmit`, `npm test` (**0 errores y 0 warnings**) y `npx prettier --check src` pasan limpios.

## Estructura

```
*.html                 Una página por archivo, en la raíz (no modificar los HTML proporcionados)
vite.config.js         Cada página nueva debe añadirse en build.rollupOptions.input
src/
  <pagina>.ts          Un script por página (index.ts, login.ts, profile.ts...)
  utils.ts             Código compartido entre páginas
  constants.ts         SERVER
  classes/             Clases: servicios (*.service.ts), Http, MapService, MyGeolocation
  interfaces/          Interfaces de datos y de respuestas (responses.ts)
```

- **Todas las clases** van en `src/classes` y **todas las interfaces** en `src/interfaces`.
- Un servicio por recurso de la API: `ProductsService` → `/products`, `UserService` → `/users`, `AuthService` → `/auth`, `RatingsService` → `/ratings`, `CategoriesService` → `/categories`.

## Servicios y la clase Http

- Los servicios tienen una instancia privada `#http = new Http();` y **nunca** tocan el DOM.
- Los métodos de `Http` son genéricos y **siempre** se les indica el tipo: `get<T>`, `delete<T>`, `post<T, U>`, `put<T, U>` (`T` = respuesta, `U` = datos enviados). Las respuestas están tipadas en `src/interfaces/responses.ts`.
- Los métodos son `async`, tienen tipo de retorno explícito y devuelven el dato útil, no la respuesta envuelta:

```ts
async getProfile(id?: number): Promise<User> {
  const url = id ? `${SERVER}/users/${id}` : `${SERVER}/users/me`;
  const resp = await this.#http.get<UserResponse>(url);
  return resp.user;
}
```

- Si el servidor no devuelve nada útil: `Promise<void>` con `await` (no `return`).
- Los parámetros de consulta se construyen con `URLSearchParams` (`append` para los opcionales).
- `Http` añade el token (`localStorage`, clave `"token"`) y, si hay error, lanza el JSON del servidor.

## Scripts de página

Orden dentro de cada `src/<pagina>.ts`:

1. Imports (los tipos con `import { type X }`, las rutas con extensión `.ts`).
2. **Comprobación de sesión al principio**:
   - Páginas privadas: `initAuthenticatedPage();` (de `utils.ts`; valida el token y configura `#logout`).
   - `login` y `register`: `authService.checkToken().then(() => location.assign("index.html")).catch(...)`.
3. Instancias de servicios y lectura de parámetros (`new URLSearchParams(location.search)`).
4. Referencias al DOM en constantes, con el cast al tipo concreto:
   `const photo = document.getElementById("photo") as HTMLImageElement;`
5. Carga inicial de datos (con `.then(...).catch(...)` o `Promise.all` si son varias peticiones).
6. Listeners de nivel superior con `addEventListener`.
7. Funciones `showX` / `createX` declaradas con `function`.

## Estilo de código

- **Formato**: Prettier con el `.prettierrc` del proyecto (comillas dobles, `;`, `trailingComma: "es5"`, 2 espacios, flechas sin paréntesis cuando hay un solo parámetro).
- **Tipado estricto**: prohibido `any`. Tipo de retorno explícito en todas las funciones, incluidas las flechas de los listeners async (`async (event): Promise<void> => {...}`).
- **Nombres** en inglés y descriptivos (`productsContainer`, `showProduct`, `toggleEditMode`); los textos que ve el usuario, en español.
- Usar métodos de array (`map`, `filter`, `reduce`, `forEach`) en vez de bucles `for` clásicos.
- Mostrar/ocultar con `element.classList.toggle("d-none", condicion)`.
- Contenido dinámico repetido: clonar un `<template>` con `content.firstElementChild?.cloneNode(true)` y rellenarlo con `textContent`, `src` y `href` (**nunca** `innerHTML` con datos del servidor).
- En elementos que se vuelven a pintar, usar `onclick = ...` (sustituye el listener anterior); en elementos que se configuran una sola vez, `addEventListener`.
- Formateo de números y fechas en español con `distanceFormat` y `dateFormat` de `utils.ts` (`Intl.NumberFormat` / `Intl.DateTimeFormat` con `"es-ES"`).
- Pocos comentarios dentro del código; si hace falta documentar, JSDoc encima de funciones o clases.

## Errores y feedback al usuario

- Toda llamada asíncrona de nivel superior debe tener `.catch(...)` (ESLint lo exige).
- En formularios: `try/catch` dentro de un listener `async` y `alert(getErrorMessage(error, "Mensaje por defecto"))`. `getErrorMessage` (en `utils.ts`) une los mensajes cuando el servidor devuelve un array.
- Login, compra y borrado devuelven `{ error: string }`: `(error as { error?: string }).error ?? "Mensaje por defecto"`.
- Confirmar con `confirm(...)` antes de acciones destructivas (borrar, comprar).
- Mostrar un mensaje de éxito cuando se actualizan datos del perfil.

## No repetir código

Si un fragmento se usa en más de una página (formateadores, mensajes de error, cabecera de sesión...), va a `src/utils.ts` como `export` y se importa. Antes de crear algo nuevo, revisa si ya existe en `utils.ts` o en un servicio.

## Checklist para añadir una página

1. Crear `<pagina>.html` en la raíz con la misma barra de navegación (`navbar` con `#logout`) y `<script type="module" src="src/<pagina>.ts">`.
2. Añadirla a `vite.config.js`.
3. Si necesita endpoints nuevos: interfaz de respuesta en `responses.ts` y método tipado en el servicio correspondiente.
4. Crear `src/<pagina>.ts` siguiendo el orden de la sección "Scripts de página".
5. Pasar `tsc`, `npm test`, `npm run format` y comprobar que `npm run build` genera el HTML en `dist/`.
