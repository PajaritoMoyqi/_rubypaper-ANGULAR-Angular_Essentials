import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable, fromEvent, Subscription, from, of, throwError } from 'rxjs';
import { map, filter, tap, debounceTime, switchMap, catchError } from 'rxjs/operators'
import { FormControl } from '@angular/forms'
import { HttpClient } from '@angular/common/http'

interface GithubUser {
  login: number;
  name: string;
}

@Component({
  selector: 'app-root',
  template: `
    <h3>Mouse Coordinates</h3>
    <h3>X: {{posX}} Y: {{posY}}</h3>
    <p>{{values}}</p>
    <h2>Observable Events</h2>
    <input type="text" placeholder="Enter github userid" [formControl]="searchInput">
    <pre>{{githubUser | json}}</pre>
  `,
  styleUrls: ['./app.component.css']
})

export class AppComponent implements OnInit, OnDestroy{
  title = 'Mousepoint';
  mousePosition$ :Observable<Event>;
  posX: number = 0;
  posY: number = 0;

  myArray = [1,2,3,4,5];
  subscription: Subscription;
  values: number[] = [];

  searchInput: FormControl = new FormControl('');
  githubUser: GithubUser;
  subscription2: Subscription;

  constructor(private http: HttpClient){}

  ngOnInit(){
    this.mousePosition$ = fromEvent(document, 'mousemove');
    this.mousePosition$.subscribe(
      (event: MouseEvent) => {
        this.posX = event.clientX;
        this.posY = event.clientY;
      },
      error => console.log(error),
      ()=>console.log('complete!')
    );

    const observable$ = from(this.myArray);
    this.subscription = observable$
      .pipe(
        map(item=>item*2),
        filter(item=>item>5),
        tap(item=>console.log(item))
      )
      .subscribe(
        value=>this.values.push(value),
        error=>console.log(error),
        ()=>console.log('Streaming finished')
      );
    
    this.subscription2 = this.searchInput.valueChanges
      .pipe(
        debounceTime(500),
        switchMap((userId: string)=> this.getGithubUser(userId))
      )
      .subscribe(
        user=>this.githubUser=user,
        error=>console.log(error)
      );
  }

  ngOnDestroy(){
    this.subscription.unsubscribe();
    this.subscription2.unsubscribe();
  }

  
  getGithubUser(userId: string): Observable<GithubUser>{
    return this.http
      .get<GithubUser>(`http://api.github.com/users/${userId}`)
      .pipe(
        map(user=>({login:user.login, name:user.name})),
        tap(console.log),
        catchError(err=>{
          if(err.status===404){
            return of(`[ERROR] Not found user: ${userId}`);
          }else{
            return throwError(err);
          }
        })
      );
  }
}
