# Challenge Performance - k6

Proyecto preparado para resolver la parte de **performance** del reto usando **k6**. El PDF pide probar `POST /products/add` a **50 TPS** y **100 TPS** durante **1 minuto** en ambos casos, obteniendo primero un JWT desde `POST /auth/login` y enviando un `title` distinto en cada request. fileciteturn7file0

## Qué incluye

- Script k6 con dos escenarios:
  - `50 TPS` por `1 minuto`
  - `100 TPS` por `1 minuto`
- `setup()` para autenticarse y obtener el JWT
- `title` único por request
- thresholds base para tasa de error y tiempos de respuesta
- reporte ejecutivo en `reports/`

## Requisitos previos

- k6 instalado

## Ejecución

```bash
k6 run scripts/add-products.js
```

Opcionalmente puedes sobreescribir las credenciales si el endpoint cambia:

```bash
DUMMY_USER=emilys DUMMY_PASSWORD=emilyspass k6 run scripts/add-products.js
```

## Salida sugerida en JSON

```bash
k6 run --summary-export=reports/summary.json scripts/add-products.js
```

## Enfoque de performance recomendado

Para una e-commerce con 1500 ventas diarias que se quintuplican en eventos de alta demanda, las pruebas más oportunas son:

- **baseline / smoke performance** para medir la línea base
- **load test** para validar operación esperada
- **stress test** para encontrar el punto de degradación
- **spike test** para campañas como Black Friday
- **soak test** para validar estabilidad en cargas sostenidas

## Entregables del proyecto

- `scripts/add-products.js`
- `reports/non-technical-report.md`
- `reports/non-technical-report.docx`
