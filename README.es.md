# ☕ Coffee Office para Herdr

Mira quién está trabajando y quién espera tu respuesta. Cuando un agente levanta la mano, pulsa su personaje para abrir la terminal correcta. Los agentes libres pueden ir a la cocina a tomar café.

[Descargar el plugin](https://github.com/eriktaveras/herdr-coffee-office/releases/latest/download/coffee-office.zip) · [Ver el video](https://github.com/eriktaveras/herdr-coffee-office/releases/latest/download/Coffee-Office-demo.mp4) · [English](README.md)

![Oficina con datos de demostración](preview.png)

## Explora la demo

Descomprime el ZIP y abre **mods/coffee-office/index.html** en un navegador con WebGL 2. Pulsa **Cocina → Pausa para café**. Verás a tres agentes caminar hacia la barra. La demo funciona sin conexión, con personajes ficticios y sin instalar nada.

## Conecta tus agentes

**[▶ Cómo instalarlo en macOS · Video de 37 segundos](https://github.com/eriktaveras/herdr-coffee-office/releases/download/v1.0.0/instalar-coffee-office.mp4)**

Necesitas [Herdr de escritorio](https://herdr.dev/), sus comandos `herdr-app` y `hc`, Node.js 20 o posterior y un navegador. Probado en macOS con herdr-app 0.1.21 y hc 0.1.23. Otros sistemas siguen sin verificar.

1. Descarga **coffee-office.zip**, descomprímelo y revisa los archivos.
2. Dentro de la carpeta extraída, ejecuta `node install.mjs`. Si ya hay una instalación, el proceso se detiene sin reemplazarla. Conserva tu diseño y tus atajos.
3. Abre la paleta de comandos de Herdr y busca **Coffee Office**. Elige **Oficina**, **Cocina** o **Demo**. La escena se abre en tu navegador.

**Ejemplo del paso 2 en macOS** para el ZIP descomprimido en Descargas. Para el paso 3, abre la paleta con **⌘⇧P**.

```sh
cd ~/Downloads/coffee-office
node install.mjs
```

Si prefieres instalarlo a mano, copia la carpeta **mods/coffee-office** dentro de `~/.config/herdr-app/mods/`. Si usas `HERDR_APP_HOME`, emplea su carpeta de mods. Comprueba la instalación predeterminada con `herdr-app check "$HOME/.config/herdr-app/mods/coffee-office"`.

## Controles

- Pulsa un nombre o una tecla del **1 al 6** para seguir a un agente. Hay seis escritorios por piso. Pulsa el personaje o **↗** para ir a su terminal desde el escritorio.
- **J** localiza solicitudes pendientes. **/** busca en el equipo. **L** alterna las etiquetas, **F** amplía la sala y **?** muestra los atajos.
- Arrastra para girar, usa la rueda o dos dedos para acercar y **Esc** para volver. En **Personajes** puedes girar los modelos y probar sus gestos.
- Usa **Invitar a café** para elegir a un agente libre. La barra admite tres a la vez. Los agentes en pausa también van por su cuenta y vuelven cuando reciben trabajo o necesitan ayuda. El café solo cambia la animación.

![Pausa de café](docs/coffee.png)

## Privacidad y celular

El panel nativo ejecuta Node. La vista en vivo inicia un servicio en `127.0.0.1:17973` que se detiene tras aproximadamente una hora sin consultas. El mod incluye los recursos gráficos y no incorpora analítica.

El servicio consulta `herdr-app ls` y `hc ls --json`. La página recibe el nombre del equipo, la aplicación, un identificador temporal y el estado. Al abrir una terminal, usa `herdr-app do pane.focus` y confirma con `herdr-app status`. Nunca envía teclas ni acepta solicitudes por ti.

Los **indicios de actividad** están desactivados inicialmente. Al activarlos en el escritorio, el servicio lee la pantalla visible de agentes activos o bloqueados con `hc read --lines 0`. Puede incluir texto privado. El mod no guarda ese texto y solo manda categorías estimadas al navegador. Otras pestañas abiertas pueden seguir solicitando indicios.

Para usar la [vista de celular](docs/mobile.png), conecta ambos dispositivos a Tailscale. En el escritorio, pulsa el teléfono y **Crear QR temporal**. Esto abre una vista de solo lectura en la IP de Tailscale, puerto 17974, durante 30 minutos. Cualquiera con el enlace y acceso a esa red podrá ver los nombres de equipo y los estados. Mantén el QR privado. Para finalizar antes pulsa **Desactivar ahora**.

## Ayuda y desinstalación

Si la oficina está vacía, abre un agente en una ventana visible de Herdr. Si aparece desconectada, comprueba ambos comandos y el puerto 17973. Para diagnosticar el arranque, ejecuta `node mods/coffee-office/launch.mjs` dentro de la carpeta extraída.

Para desinstalar, apaga el acceso móvil, cierra las pestañas y mueve **coffee-office** fuera de la carpeta de mods. Para actualizar, conserva esa copia y espera a que se detenga el servicio anterior antes de ejecutar el nuevo instalador.

Creado por Erik Taveras. La [licencia MIT](LICENSE) cubre el código y el arte originales. Las marcas de terceros pertenecen a sus titulares. Este es un proyecto independiente de la comunidad. Consulta las [licencias de las bibliotecas](mods/coffee-office/THIRD_PARTY.txt).
