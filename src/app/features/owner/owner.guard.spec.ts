import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';

import { AuthGateway } from '../../core/data/auth-gateway';
import { DemoAuthGateway } from '../../core/data/demo-auth';
import { ownerGuard } from './owner.guard';

describe('ownerGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthGateway, useClass: DemoAuthGateway }],
    });
  });

  /** Τρέχει τον guard όπως θα τον έτρεχε ο router. */
  const runGuard = () =>
    TestBed.runInInjectionContext(() => ownerGuard({} as never, {} as never)) as Promise<boolean | UrlTree>;

  it('without sign-in it sends to /owner/login', async () => {
    const result = await runGuard();
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/owner/login');
  });

  it('after the right code it lets the owner in', async () => {
    await TestBed.inject(AuthGateway).verifyCode('owner@kalopsia.gr', DemoAuthGateway.CODE);
    expect(await runGuard()).toBe(true);
  });

  it('a wrong code does not let anyone in', async () => {
    await TestBed.inject(AuthGateway).verifyCode('owner@kalopsia.gr', '000000');
    expect(await runGuard()).not.toBe(true);
  });
});