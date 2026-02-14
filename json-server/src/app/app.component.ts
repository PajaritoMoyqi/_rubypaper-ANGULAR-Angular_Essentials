import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Todo } from './todo.interface';
import { TodoService } from './todo.service';

 
@Component({
  selector: 'app-root',
  template: `
    <input type="text" [(ngModel)]="content" placeholder="todo">
    <button (click)="addTodo()">Add</button>
    <ul>
      <li *ngFor="let todo of todos" [class.completed]="todo.completed">
        {{ todo.content }}
        <button (click)="changeTodo(todo)">change completed</button>
        <button (click)="toggleTodo(todo)">toggle completed</button>
        <button (click)="removeTodo(todo.id)">Delete</button>
      </li>
    </ul>
    <pre>{{ todos | json }}</pre>
  `,
  styles: [`
    .completed {
      text-decoration: line-through;
    }
  `]
})
export class AppComponent implements OnInit {
  title: 'ff'
  todos: Todo[];
  content: string;

  constructor(private todo: TodoService) {}

  ngOnInit() {
    // 모든 todo를 획득하여 템플릿에 반영한다.
    this.todo.getAll()
      .subscribe(
        todos => this.todos = todos,
        error => console.error('[TodoService.getAll]', error)
      );
  }

    // 새로운 todo를 생성하고 생성된 todo를 기존 todo에 추가하여 템플릿에 반영한다.
  addTodo() {
    if (!this.content) { return; }

    this.todo.add(this.content)
      .subscribe(
        todo => this.todos = [...this.todos, todo],
        error => console.error('[TodoService.add]', error)
      );

    this.content = '';
  }

  changeTodo(todo: Todo){
    this.todo.change(todo)
      .subscribe(
        newTodo => this.todos = this.todos.map(
          todo => todo.id == newTodo.id ? newTodo : todo
        ),
        error => console.error('[TodoService.change]', error)
      );
  }

  toggleTodo(todo: Todo){
    this.todo.toggle(todo)
      .subscribe(
        newTodo => this.todos = this.todos.map(
          todo => todo.id == newTodo.id ? newTodo : todo
        ),
        error => console.error('[TodoService.toggle]', error)
      );
  }

  removeTodo(id:number){
    this.todo.remove(id)
      .subscribe(
        ()=> this.todos = this.todos.filter(todo => todo.id !== id),
        error => console.error('[TodoService.remove]', error)
      );
  }

}
