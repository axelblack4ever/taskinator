import { FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AccountLinkPage } from './account-link.page';
import { accountToken, AccountLinkService } from './account-link.service';

describe('AccountLinkPage', () => {
  const token = 'example_valid_token_string_1234';
  let open: jasmine.Spy;
  let setPassword: jasmine.Spy;
  let close: jasmine.Spy;
  let replaceState: jasmine.Spy;

  function page(hash: string, type = 'recovery') {
    return new AccountLinkPage(new FormBuilder(),
      { snapshot: { data: { linkType: type } } } as unknown as ActivatedRoute,
      { open } as unknown as AccountLinkService,
      { defaultView: { location: { hash, pathname: '/reset-password' }, history: { replaceState } } } as unknown as Document);
  }

  beforeEach(() => {
    close = jasmine.createSpy().and.resolveTo(undefined);
    setPassword = jasmine.createSpy().and.resolveTo(undefined);
    open = jasmine.createSpy().and.resolveTo({ setPassword, close });
    replaceState = jasmine.createSpy();
  });

  it('requires exactly one token in the URL fragment', () => {
    expect(accountToken('#token_hash=broken')).toBeNull();
    expect(accountToken('#access_token=' + token)).toBeNull();
    expect(accountToken('#token_hash=' + token + '&token_hash=' + token)).toBeNull();
  });

  it('does not consult Auth without a recovery token', async () => {
    const component = page('');
    await component.ngOnInit();
    expect(component.status).toBe('invalid');
    expect(open).not.toHaveBeenCalled();
  });

  it('removes the token from the URL and refuses an expired or reused link', async () => {
    open.and.rejectWith(new Error('expired'));
    const component = page('#token_hash=' + token);
    await component.ngOnInit();
    expect(replaceState).toHaveBeenCalledOnceWith(undefined, '', '/reset-password');
    expect(open).toHaveBeenCalledOnceWith(token, 'recovery');
    expect(component.status).toBe('invalid');
  });

  it('requires matching passwords and closes the temporary session when saved', async () => {
    const component = page('#token_hash=' + token, 'invite');
    await component.ngOnInit();
    expect(open).toHaveBeenCalledOnceWith(token, 'invite');
    component.form.setValue({ password: 'a-local-test-password', confirmation: 'different' });
    await component.save();
    expect(setPassword).not.toHaveBeenCalled();
    component.form.controls.confirmation.setValue('a-local-test-password');
    await component.save();
    expect(setPassword).toHaveBeenCalledOnceWith('a-local-test-password');
    expect(close).toHaveBeenCalledTimes(1);
    expect(component.status).toBe('saved');
  });

  it('stays on the form when the provider rejects the password', async () => {
    const component = page('#token_hash=' + token);
    setPassword.and.rejectWith(new Error('rejected'));
    await component.ngOnInit();
    component.form.setValue({ password: 'a-local-test-password', confirmation: 'a-local-test-password' });
    await component.save();
    expect(component.status).toBe('ready');
    expect(component.error).toContain('No se pudo guardar');
  });
});
