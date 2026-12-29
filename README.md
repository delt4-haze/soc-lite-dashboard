# soc-lite-dashboard

SOC Lite es un panel de control ligero para el Centro de Operaciones de Seguridad (SOC) desarrollado con Next.js. Ofrece al analista una visión integral de la actividad de seguridad:

- **Indicadores clave de rendimiento (KPI): alertas totales, alertas críticas abiertas, IP bloqueadas y tiempo medio de respuesta (MTTR), comparados con el periodo anterior.

- **Gráfico de actividad:** volumen de alertas por gravedad en las últimas 24 horas, 7 días o 30 días.

- **Tabla de alertas:** búsqueda por IP, host, regla o ID, y filtrado por gravedad y estado.

- **Caja de detalles de alerta:** origen y destino, geolocalización, mapeo MITRE ATT&CK, datos sin procesar y cronología. Desde la caja, el analista puede marcar una alerta como en investigación o mitigada, bloquear su IP de origen y deshacer estas acciones reabriendo la alerta o desbloqueando la IP.

La interfaz está en español.

## Datos simulados

SOC Lite no está conectado a un SIEM ni a ningún otro sistema backend. Todas las alertas, series de actividad y métricas se generan en [`lib/mock-data.ts`](lib/mock-data.ts) mediante un generador pseudoaleatorio con una semilla, anclado a un tiempo de referencia fijo, por lo que los mismos datos aparecen en cada carga.

## Acciones del analista y persistencia

Las acciones del analista son el único estado que cambia. Se guardan en el `localStorage` del navegador (bajo la clave `soc-lite:analyst-actions:v1`) mediante [`lib/analyst-actions.ts`](lib/analyst-actions.ts), por lo que se conservan tras recargar la página y se mantienen sincronizadas entre las pestañas del mismo navegador. Se almacenan tres tipos de acciones:

- Cambios en el estado de la alerta (en investigación o mitigada).

- Direcciones IP de origen bloqueadas.

- Las entradas de la línea de tiempo que estas acciones añaden a una alerta.

Las acciones guardadas se aplican sobre los datos simulados, que nunca se modifican. En el panel de alertas, **Reabrir alerta** restablece una alerta mitigada al estado de investigación y **Desbloquear IP** elimina el bloqueo; cada una agrega su propia entrada en la línea de tiempo.

Dado que los datos residen únicamente en `localStorage`, son específicos de cada navegador y dispositivo: no se comparten con otros analistas ni se envían a ningún servidor. Borrar los datos del sitio en su navegador restablece todo a la línea base simulada. Si `localStorage` no está disponible o está lleno (por ejemplo, en algunos modos de navegación privada), las acciones siguen funcionando, pero solo se conservan hasta que recargue la página.

## Ejecución local

Requisitos: Node.js 20.9 o posterior y [pnpm](https://pnpm.io) (la versión se especifica en `package.json` dentro de `packageManager`).

```bash
pnpm install
pnpm dev
```

Luego, abra [http://localhost:3000](http://localhost:3000).

Otros scripts:

| Comando | Descripción |

| ------------ | --------------------------------- |

| `pnpm build` | Crear una compilación de producción |

| `pnpm start` | Ejecutar la compilación de producción |

| `pnpm lint` | Ejecutar ESLint |

## Estructura del proyecto

```
app/ Entrada del enrutador de aplicaciones de Next.js (diseño, página, estilos globales)
components/soc/ Componentes del panel de control (encabezado, tarjetas de KPI, gráfico, tabla, cajón lateral)
lib/mock-data.ts Tipos y datos simulados
lib/analyst-actions.ts Acciones de analistas almacenadas en localStorage
lib/format.ts Ayudas para formatear números y fechas
```

## Tecnologías utilizadas

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Recharts y lucide-react.
 
