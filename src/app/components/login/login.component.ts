import { Component, inject } from '@angular/core';
import  { FormsModule } from '@angular/forms';
import { Router , RouterLink} from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginRequest } from  '../../models/auth.model';

@Component({
  selector: 'app-login',
  standalone:true,
  imports: [FormsModule,RouterLink],
  templateUrl : './login.component.html',
  styleUrl : './login.component.css'
})
export class LoginComponent {
   private authService = inject(AuthService);
   private router = inject(Router);

   credential: LoginRequest = {
     email : '',
     password: ''
   }
   loading = false;
   errorMsg = '';

   onLogin(): void
   {
     this.loading =  true;
     this.errorMsg = '';

     this.authService.login(this.credential).subscribe(
      {
         next:() =>{
            this.loading =false;
            this.router.navigate(['/policies'])
         },
         error:(err) => 
          {
            this.loading =  false;
            this.errorMsg = err?.error?.message||'Invalid email or password';

          }      
      }
     )
   }
}
