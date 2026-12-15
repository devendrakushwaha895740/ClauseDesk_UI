import { Component , inject} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from  '../../services/auth.service';
import { RegisterRequest } from '../../models/auth.model';

@Component({
  imports: [FormsModule],
  selector: 'app-register',
  standalone:true,
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {

  private authService = inject(AuthService);
  private router  = inject(Router);

  formData : RegisterRequest = {
    fullName : '',
    email: '',
    password: '',
    role: 'User' 
  };
  loading = false;
  errorMsg = '';
  
  onRegister():void{
    this.loading = true;
    this.errorMsg = '';

    this.authService.register(this.formData).subscribe({
      next: () =>{
        this.loading = false;
        this.router.navigate(['/']);
      },
      error:(err) => {
        this.loading = false;
        this.errorMsg = err?.error?.message || 'Registration failed. Please try again';
      }

    })
  }


}
