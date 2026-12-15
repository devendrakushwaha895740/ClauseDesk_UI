import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { Register } from './components/register/register';
import { Policies } from './components/policies/policies';


export const routes: Routes = [
    {path: 'login', component : LoginComponent},
    { path: 'register', component: Register },
    { path: 'policies', component: Policies },
    { path: '', redirectTo : 'login', pathMatch: 'full'}
];
