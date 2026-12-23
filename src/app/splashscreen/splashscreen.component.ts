import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../logo/logo.component';

@Component({
  selector: 'app-splashscreen',
  imports: [LogoComponent, RouterLink],
  templateUrl: './splashscreen.component.html',
  styleUrl: './splashscreen.component.scss',
})
export class SplashscreenComponent {}
