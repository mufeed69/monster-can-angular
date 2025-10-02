import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MonsterCanViewerComponent } from './monster-can-viewer/monster-can-viewer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MonsterCanViewerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('angular-monster-can');
}
