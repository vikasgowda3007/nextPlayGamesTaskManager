import { Component } from '@angular/core';
import { Board } from './features/board/board';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Board],
  template: `<app-board />`,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }
  `],
})
export class App {}
