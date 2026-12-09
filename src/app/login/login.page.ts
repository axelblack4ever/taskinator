// src/app/login/login.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  IonContent, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonButton, 
  IonCard, 
  IonCardHeader, 
  IonCardTitle, 
  IonCardContent,
  IonSpinner,
  IonNote,
  ToastController
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    ReactiveFormsModule,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonSpinner,
    IonNote,
  ]
})
export class LoginPage implements OnInit {
  loginForm: FormGroup;
  resetPasswordForm: FormGroup;
  isLoading = false;
  currentMode: 'login' | 'reset' = 'login';
  redirectUrl = '/tabs/today';
  status = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    this.resetPasswordForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit() {
    this.redirectUrl = safeReturnPath(this.route.snapshot.queryParamMap.get('redirectUrl'));
  }

  async login() {
    if (this.loginForm.invalid || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const { email, password } = this.loginForm.value;

    try {
      const { session, error } = await this.authService.signIn(email, password);
      
      if (error) {
        throw error;
      }

      if (session) {
        await this.router.navigateByUrl(this.redirectUrl, { replaceUrl: true });
      }
    } catch {
      await this.showToast('No se pudo iniciar sesión. Revisa el correo y la contraseña e inténtalo de nuevo.');
    } finally {
      this.isLoading = false;
    }
  }

  async resetPassword() {
    if (this.resetPasswordForm.invalid || this.isLoading) return;

    this.isLoading = true;
    const { email } = this.resetPasswordForm.value;
    try {
      // La respuesta que ve la persona no confirma la existencia de una cuenta.
      await this.authService.resetPassword(email.trim());
      this.status = 'Si existe una cuenta con ese correo, recibirás un enlace. Revisa también el correo no deseado.';
      this.currentMode = 'login';
    } catch {
      this.status = 'No se pudo tramitar la solicitud. Inténtalo más tarde.';
    } finally {
      this.isLoading = false;
    }
  }

  switchMode(mode: 'login' | 'reset') {
    this.status = '';
    this.currentMode = mode;
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'bottom'
    });
    toast.present();
  }
}
/** Only return to a same-app, authenticated tab route. */
export function safeReturnPath(value: string | null): string {
  return value && /^\/tabs(?:\/[a-zA-Z0-9._~-]+)+(?:[?#][^\s\\]*)?$/.test(value)
    && !value.split(/[/?#]/).some(part => part === '.' || part === '..')
    ? value : '/tabs/today';
}
