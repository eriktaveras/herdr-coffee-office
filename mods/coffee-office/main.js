import { View, div, image } from 'gpui-kit';
import { h_flex, v_flex } from 'gpui-base';
import { appHome, checking, closeOverlay, exec, home, props, theme } from 'herdr';

export default class CoffeeOffice extends View {
  init(_props,cx) {
    this.handle = cx.focus_handle();
    if (!checking() && props()?.overlay) this.handle.focus();
    this.busy = false;
    this.status = 'Se abre en tu navegador. Requiere Node.js 20 o superior.';
  }
  async open(mode, cx) {
    if (checking() || this.busy) return;
    this.busy = true;
    this.status = 'Abriendo…';
    cx.notify();
    try {
      const file = appHome() + '/mods/coffee-office/launch.mjs';
      let result;
      for (const node of ['node', home()+'/.local/bin/node', '/opt/homebrew/bin/node', '/usr/local/bin/node']) {
        try {
          result = await exec(node, [file, mode], {timeout: 12000});
          break;
        } catch (_) { /* Desktop apps may have a shorter PATH. */ }
      }
      if (!result) throw Error('Instala Node.js 20+ y comprueba el PATH de Herdr.');
      if (result.code !== 0) throw Error(result.stderr.trim().slice(0,130) || 'No se pudo abrir la oficina.');
      this.status = 'Abierto en el navegador.';
      if (props()?.overlay) closeOverlay(props().overlay);
    } catch (e) {
      this.status = String(e.message || e);
    } finally {
      this.busy = false;
      cx.notify();
    }
  }
  render() {
    const t = theme();
    const button = (mode, title, primary = false) => h_flex()
      .id('coffee-' + mode).h(36).flex_1().rounded(8).items_center().justify_center()
      .cursor_pointer().text_size(13).bg(primary ? t.accent : t.selected)
      .text_color(primary ? t.accent_foreground : t.foreground)
      .hover(s => s.bg(t.hover).text_color(t.foreground))
      .on_click((_e,cx) => cx.spawn(async ctx => this.open(mode,ctx)))
      .child(title);
    return v_flex().id('coffee-dialog').track_focus(this.handle)
      .on_key_down((e,cx) => {
        if (e.key === 'escape' && props()?.overlay) {
          closeOverlay(props().overlay);
          cx.stop_propagation();
        }
      }).size_full().p(18).gap(10).bg(t.chrome).text_color(t.foreground)
      .child(h_flex().items_center().gap(8)
        .child(div().flex_1().text_size(18).child('Coffee Office'))
        .child(div().text_size(11).text_color(t.muted).child('TAVERAS HQ  /  3D')))
      .child(image('mods/coffee-office/cover.png').w_full().h(160).rounded(9))
      .child(h_flex().gap(7).child(button('live','Oficina',true))
        .child(button('cocina','Cocina')).child(button('demo','Demo')))
      .child(div().text_size(12).text_color(t.muted).child(this.status))
      .child(div().text_size(11).text_color(t.muted).child('La demo usa agentes ficticios. Esc para cerrar.'));
  }
}
