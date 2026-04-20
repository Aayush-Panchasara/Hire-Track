import { Component, DestroyRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JobService } from '../../../jobs/services/job-service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subscription, switchMap } from 'rxjs';
import { KanbanBoard } from '../../../jobs/components/kanban-board/kanban-board';
import { Header } from '../../../../layouts/header/header';
import { Footer } from '../../../../layouts/footer/footer';

@Component({
  selector: 'app-dashboard',
  imports: [KanbanBoard, ReactiveFormsModule,Header,Footer],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit ,OnDestroy{
  
  private jobService = inject(JobService);
  private router = inject(Router);
  private filterSubscription!: Subscription  
  @ViewChild(KanbanBoard) kanbanBoard!: KanbanBoard;

  searchControl = new FormControl('');

  ngOnInit(): void {
    this.filterSubscription = this.searchControl.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap((term) => {
          if (!term?.trim()) {
            return this.jobService.getAllJobs();
          }
          return this.jobService.filterJob(term);
        }),
      )
      .subscribe({
        next: (res) => {
          // console.log("Kanban board",res);
          
          this.kanbanBoard.jobs.set(res);
        },
        error: (err) => {
          
          // console.log('Dashboard Error', err);
        },
      });
  }



  addJobClick() {
    this.router.navigate(['/add']);
  }

  ngOnDestroy(): void {
    if(this.filterSubscription){
      this.filterSubscription.unsubscribe()
    }
  }
}
