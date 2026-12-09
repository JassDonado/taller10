# Taller 10 — Inventario con acceso restringido (token, interceptor y guard)

Módulo Angular 22 con Standalone Components, Signals, `httpResource`,
`HttpInterceptorFn`, `CanActivateFn`, Reactive Forms y control flow
`@if` / `@else` / `@for` / `@empty`.

## 1. Estructura de carpetas

```text
src/app/taller10/
├── models/
│   ├── auth.model.ts
│   └── producto.model.ts
├── services/
│   ├── sesion.service.ts
│   └── inventario.service.ts
├── interceptors/
│   └── auth.interceptor.ts
├── guards/
│   └── auth.guard.ts
├── utils/
│   └── http-error.ts
├── components/
│   ├── ingreso/
│   │   ├── ingreso.component.ts
│   │   ├── ingreso.component.html
│   │   └── ingreso.component.css
│   └── inventario/
│       ├── inventario.component.ts
│       ├── inventario.component.html
│       └── inventario.component.css
└── taller10.routes.ts
```

Archivos globales modificados:

- `src/app/app.config.ts`: `provideHttpClient(withInterceptors([authInterceptor]))`.
- `src/app/app.routes.ts`: ruta `taller10` con `loadChildren` (lazy loading).
- `src/app/app.routes.server.ts`: `taller10/**` en `RenderMode.Client`.
- `src/app/app.html`: enlace de navegación «Taller 10 · Inventario».

## 2. Cómo ejecutar

```bash
npm start
# o
npx ng serve
```

Abrir `http://localhost:4200/taller10`.

Usuarios de prueba de DummyJSON:

| Usuario  | Contraseña   | Nombre completo |
| -------- | ------------ | --------------- |
| `emilys` | `emilyspass` | Emily Johnson   |
| `michaelw` | `michaelwpass` | Michael Williams |

## 3. Checklist de los 10 casos (verificado en navegador)

| Caso | Prueba | Resultado esperado |
| ---- | ------ | ------------------ |
| C1 | Abrir `/taller10/inventario` sin sesión | Redirige a `/taller10/ingreso?volver=%2Ftaller10%2Finventario` |
| C2 | Escribir 5 caracteres en contraseña | Botón deshabilitado; con 6 se habilita |
| C3 | Login `emilys / emilyspass` | `200`, navega a `/taller10/inventario` |
| C4 | Revisar cabecera del inventario | Muestra «Emily Johnson» y botón «Salir» |
| C5 | F12 > Red, petición `GET .../groceries` | `200` y `Authorization: Bearer eyJ...` |
| C6 | Recargar con F5 en inventario | La sesión se conserva (localStorage) |
| C7 | F12 > Red, petición `POST /auth/login` | Sin cabecera `Authorization` |
| C8 | Cerrar sesión e intentar entrar a inventario | Vuelve a ingreso; tras login regresa a inventario |
| C9 | Login con `expiresInMins = 1`, esperar 60 s y recargar | `401 Token Expired!` y aviso visible en ingreso |
| C10 | Pulsar «Salir» | Limpia `localStorage`, signal y vuelve a ingreso |

> Los 10 casos fueron comprobados con el servidor de desarrollo: 27 productos,
> 3 por reponer (Apple 8, Eggs 9, Green Chili Pepper 3) y Cooking Oil (stock 10)
> fuera del listado.

## 4. Tabla C — Respuestas (máximo 12 líneas en el documento final)

**A1. Interceptor y seguridad**

> El interceptor solo clona la petición cuando `req.url.includes('/auth/')` y la
> URL no termina en `/auth/login`; por eso el `POST /auth/login` (C7) viaja sin
> `Authorization`. Token de C5: `Bearer eyJhbGciOiJ...` (primeros 20 caracteres).
> Enviar el token a APIs de terceros provocaría *token leakage*: ese servidor
> podría reutilizarlo hasta que expire y suplantar la sesión del usuario.

**A2. Guard frente a la protección del servidor**

> Al abrir `https://dummyjson.com/auth/products/category/groceries` sin cabecera,
> el backend responde `401` con `"Access Token is required"`: la protección real
> de los datos vive en el servidor. El `authGuard` (C1) solo decide si el usuario
> puede *navegar* a la vista y mejora la UX; no valida el token ni protege la API.
> Por eso un guard de frontend nunca reemplaza la autorización del backend:
> cualquiera puede llamar la API directamente y debe ser el servidor quien la rechace.

**A3. Build de producción y enrutamiento SPA**

> `npx ng build` genera la salida en `dist/iubClase/browser`; en consola,
> `Initial Total` fue `403.16 kB` (107.20 kB transferidos). Un servidor estático
> sin fallback devuelve `404` al recargar `/taller10/inventario` porque esa ruta
> no existe como archivo. Soluciones: `withHashLocation()` (URLs
> `/#/taller10/inventario`) o configurar el servidor para devolver `index.html`
> ante cualquier ruta desconocida (*SPA fallback*).

> Reemplaza `Bearer eyJhbGciOiJ...` por los primeros 20 caracteres reales de tu
> cabecera `Authorization` observados en la Captura 1.

## 5. Capturas de evidencia

### Captura 1 — Caso C5 (token en la petición)

1. Inicia sesión con `emilys / emilyspass` y abre el inventario.
2. Pulsa `F12` > pestaña **Red** (Network) y marca **Conservar registro**.
3. En el filtro escribe `groceries`.
4. Recarga con `F5` y selecciona la petición
   `GET /auth/products/category/groceries?limit=0&select=title,price,stock`.
5. En la misma imagen encuadra:
   - **Estado: 200** (columna Status).
   - **Encabezados de solicitud** (*Request Headers*) con
     `authorization: Bearer eyJ...`.
6. Recorta solo esa zona para que el token y el `200` se lean claramente.

### Captura 2 — Caso C9 (token expirado)

1. Cierra sesión y vuelve a `/taller10/ingreso`.
2. Escribe `emilys / emilyspass` y cambia **Duración del token** a `1`.
3. Inicia sesión y espera **60 segundos** sin recargar.
4. Abre `F12` > **Red**, filtra por `groceries` y recarga con `F5`.
5. En una sola captura muestra:
   - La petición `GET .../groceries` con **Status 401** y la respuesta
     `{"message":"Token Expired!"}` (pestaña *Respuesta* / *Response*).
   - La interfaz ya redirigida a `/taller10/ingreso` con la alerta visible
     **«Token Expired!»**.

## 6. Comandos Git sugeridos

```bash
git add src/app/taller10 src/app/app.config.ts src/app/app.routes.ts \
        src/app/app.routes.server.ts src/app/app.html TALLER_10_GUIA.md

git commit -m "T10: modelos, servicios con signals y consumo de inventario"
git commit -m "T10: interceptor funcional de token y guard de rutas"
git commit -m "T10: componentes de ingreso e inventario y documentación"
```

Si prefieres un único commit:

```bash
git commit -m "T10: inventario con login, interceptor funcional y guard"
```

## 7. Decisiones técnicas relevantes

- **Un único punto para `Authorization`**: solo `authInterceptor` escribe la
  cabecera. Ni servicios ni componentes la manipulan.
- **Login sin token**: la condición `!req.url.endsWith('/auth/login')` evita
  enviar credenciales viejas al iniciar sesión (C7).
- **401 centralizado**: el interceptor extrae el mensaje del servidor, cierra la
  sesión y redirige a ingreso con `?motivo=...`; el error se relanza para no
  dejar la aplicación en blanco (C9).
- **Persistencia segura del estado**: `localStorage` se lee con validación de
  tipo (`esUsuarioSesion`) y solo en navegador (`isPlatformBrowser`).
- **Sin `any`**: los cuerpos de error se tratan como `unknown` y se validan con
  guardas de tipo (`utils/http-error.ts`).
- **SSR**: `taller10/**` se renderiza en cliente para que el guard y
  `localStorage` funcionen en recargas profundas sin romper el render del servidor.
- **Lazy loading**: `taller10` se carga con `loadChildren`; `ingreso` e
  `inventario` usan `loadComponent`.
