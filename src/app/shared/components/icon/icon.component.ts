import { Component, computed, input } from '@angular/core';
import { SvgIconComponent } from 'angular-svg-icon';
import { IconName } from './icon.types';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [SvgIconComponent],
  templateUrl: './icon.component.html',
  styleUrl: './icon.component.scss',
})
export class IconComponent {
  name = input.required<IconName>();
  src = computed(() => `assets/icons/${this.name()}.svg`);
}
