import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-shell">
      <header class="app-header">
        <h1>{{ title() }}</h1>
        <p class="app-subtitle">Panel de seguimiento de pedidos en tiempo real</p>
      </header>
      <main class="app-content">
        <p>La aplicacion esta lista para montar la vista de pedidos en vivo.</p>
      </main>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        color: #1f2933;
        background-color: #f5f7fa;
      }

      .app-shell {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }

      .app-header {
        padding: 1.5rem 2rem;
        background-color: #1f2933;
        color: #ffffff;
      }

      .app-header h1 {
        margin: 0;
        font-size: 1.5rem;
      }

      .app-subtitle {
        margin: 0.25rem 0 0;
        font-size: 0.95rem;
        opacity: 0.85;
      }

      .app-content {
        flex: 1;
        padding: 2rem;
      }
    `,
  ],
})
export class AppComponent {
  protected readonly title = signal('Pedidos en vivo');
}