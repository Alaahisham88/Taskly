import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Project } from '../../../models/project';
import { RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, RouterLinkActive],
  providers: [DatePipe],
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.scss',
})
export class ProjectCardComponent {
  @Input({ required: true }) project!: Project;
  @Output() edit = new EventEmitter<string>();
  @Output() selected = new EventEmitter<string>();

  onEdit(): void {
    this.edit.emit(this.project.id);
  }

  onSelect(): void {
    this.selected.emit(this.project.id);
  }

  editProject(event: MouseEvent): void {
    event.stopPropagation();
    this.edit.emit(this.project.id);
  }
}
