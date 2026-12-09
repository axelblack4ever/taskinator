import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonInput } from '@ionic/angular/standalone';
import { accountToken, AccountLinkService, PasswordLink } from './account-link.service';

@Component({
  selector: 'app-account-link',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, IonButton, IonContent, IonInput],
  template: `
    <ion-content class="ion-padding">
      <main class="account">
        <h1>{{ invite ? 'Activa tu cuenta' : 'Crea una nueva contraseña' }}</h1>
        <p *ngIf="status === 'checking'" role="status">Comprobando el enlace…</p>
        <p *ngIf="status === 'invalid'" role="alert">
          Este enlace no es válido, ya se usó o ha caducado. {{ invite
            ? 'Solicita una nueva invitación a quien te invitó.'
            : 'Puedes pedir otro enlace desde el inicio de sesión.' }}
        </p>
        <form *ngIf="status === 'ready'" [formGroup]="form" (ngSubmit)="save()">
          <p>Usa una contraseña de al menos 12 caracteres.</p>
          <ion-input label="Nueva contraseña" labelPlacement="stacked" formControlName="password"
            type="password" autocomplete="new-password"></ion-input>
          <ion-input label="Repite la contraseña" labelPlacement="stacked" formControlName="confirmation"
            type="password" autocomplete="new-password"></ion-input>
          <p *ngIf="form.hasError('mismatch') && form.controls.confirmation.touched" role="alert">
            Las contraseñas no coinciden.
          </p>
          <p *ngIf="error" role="alert">{{ error }}</p>
          <ion-button expand="block" type="submit" [disabled]="form.invalid || saving">
            {{ saving ? 'Guardando…' : 'Guardar contraseña' }}
          </ion-button>
        </form>
        <p *ngIf="status === 'saved'" role="status">Contraseña guardada. Ya puedes iniciar sesión.</p>
        <ion-button *ngIf="status === 'saved' || status === 'invalid'" fill="clear" routerLink="/login">
          Ir al inicio de sesión
        </ion-button>
      </main>
    </ion-content>`,
  styles: ['.account { max-width: 32rem; margin: 3rem auto; } ion-input { margin-bottom: 1rem; }'],
})
export class AccountLinkPage implements OnInit, OnDestroy {
  status: 'checking' | 'invalid' | 'ready' | 'saved' = 'checking';
  saving = false;
  error = '';
  invite = false;
  private link?: PasswordLink;
  private destroyed = false;
  readonly form = this.forms.nonNullable.group({
    password: ['', [Validators.required, Validators.minLength(12)]],
    confirmation: ['', Validators.required],
  }, { validators: (c: AbstractControl) =>
    c.get('password')?.value === c.get('confirmation')?.value ? null : { mismatch: true },
  });

  constructor(
    private forms: FormBuilder,
    private route: ActivatedRoute,
    private links: AccountLinkService,
    @Inject(DOCUMENT) private document: Document,
  ) {}

  async ngOnInit(): Promise<void> {
    this.invite = this.route.snapshot.data['linkType'] === 'invite';
    const window = this.document.defaultView;
    const token = accountToken(window?.location.hash ?? '');
    if (window?.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname);
    if (!token) { this.status = 'invalid'; return; }
    try {
      const session = await this.links.open(token, this.invite ? 'invite' : 'recovery');
      if (this.destroyed) { void session.close().catch(() => undefined); return; }
      this.link = session;
      this.status = 'ready';
    } catch {
      this.status = 'invalid';
    }
  }

  async save(): Promise<void> {
    if (!this.link || this.form.invalid || this.saving || this.status !== 'ready') return;
    this.saving = true;
    this.error = '';
    try {
      await this.link.setPassword(this.form.controls.password.value);
      this.form.reset();
      this.status = 'saved';
      this.releaseLink();
    } catch {
      this.error = 'No se pudo guardar la contraseña. Prueba otra contraseña o solicita un enlace nuevo.';
    } finally {
      this.saving = false;
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.releaseLink();
  }

  private releaseLink(): void {
    const link = this.link;
    this.link = undefined;
    if (link) void link.close().catch(() => undefined);
  }
}
