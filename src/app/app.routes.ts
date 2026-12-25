import { Routes } from '@angular/router';
import { ExamComponent } from './exam/exam.component';
import { ExamLearningComponent } from './exam-learning/exam-learning.component';
import { ExamOverviewComponent } from './exam-overview/exam-overview.component';
import { ExamStatsComponent } from './exam-stats/exam-stats.component';
import { ExamTestComponent } from './exam-test/exam-test.component';
import { SplashscreenComponent } from './splashscreen/splashscreen.component';

export const routes: Routes = [
  { path: '', component: SplashscreenComponent, pathMatch: 'full' },
  { path: 'exam', component: ExamOverviewComponent },
  { path: 'exam/:exam', component: ExamComponent },
  { path: 'exam/:exam/learning', component: ExamLearningComponent },
  { path: 'exam/:exam/stats', component: ExamStatsComponent },
  { path: 'exam/:exam/test', component: ExamTestComponent },
];
