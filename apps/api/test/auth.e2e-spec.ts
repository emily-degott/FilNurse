import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { MailerService } from '../src/mailer/mailer.service';
import { AuthResponse } from '../src/auth/types/auth-response.type';
import { RegisterResponse } from '../src/auth/types/register-response.type';

const asAuthResponse = (body: unknown) => body as AuthResponse;
const asRegisterResponse = (body: unknown) => body as RegisterResponse;

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let mailerService: MailerService;

  const uniqueEmail = (label: string) =>
    `${label}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;

  // Double-Opt-In (auth.service.ts: register() gibt nie Tokens aus) — Tests,
  // die einen einsatzbereiten HOSPITAL_ADMIN-Account brauchen, registrieren
  // und verifizieren über das `verificationToken`, das außerhalb von
  // production mitgeschickt wird (das öffentliche Register-Endpoint vergibt
  // nur noch HOSPITAL_ADMIN, siehe RA-8042-Leitplanke in register.dto.ts).
  async function registerAndVerify(
    email: string,
    password: string,
  ): Promise<void> {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password })
      .expect(201);
    const token = asRegisterResponse(res.body).verificationToken;
    expect(token).toBeTruthy();
    await request(app.getHttpServer())
      .get('/auth/verify-email')
      .query({ token })
      .expect(204);
  }

  // OPERATOR/AGENCY_ADMIN können sich nicht selbst registrieren (RA-8042) —
  // für Tests, die einen solchen Account brauchen, legen wir ihn direkt per
  // Prisma an, analog zum echten Provisioning-Weg (Seed-Skript bzw.
  // agency.service.ts: createAgency).
  async function createVerifiedUser(
    email: string,
    password: string,
    role: 'OPERATOR' | 'AGENCY_ADMIN',
  ): Promise<void> {
    const bcrypt = await import('bcrypt');
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.create({
      data: { email, passwordHash, role, emailVerified: true },
    });
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    prisma = moduleFixture.get(PrismaService);
    mailerService = moduleFixture.get(MailerService);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { contains: '@example.com' } },
    });
    await app.close();
  });

  it('registers a hospital admin and requires email verification before login', async () => {
    const email = uniqueEmail('hospital-register');
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1' })
      .expect(201);

    const body = asRegisterResponse(res.body);
    expect(body.email).toBe(email);
    expect(body.verificationToken).toBeTruthy();

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'supersecret1' })
      .expect(401);

    await request(app.getHttpServer())
      .get('/auth/verify-email')
      .query({ token: body.verificationToken })
      .expect(204);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'supersecret1' })
      .expect(200);

    expect(asAuthResponse(loginRes.body).accessToken).toBeDefined();
    expect(loginRes.headers['set-cookie']?.[0]).toMatch(/refreshToken=/);
  });

  it('rejects registration with a duplicate email', async () => {
    const email = uniqueEmail('dup');
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1' })
      .expect(409);
  });

  it('ignores a role field on the public register endpoint (RA-8042: no agency/operator self-signup)', async () => {
    const email = uniqueEmail('role-injection');
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'AGENCY_ADMIN' })
      .expect(201);

    const token = asRegisterResponse(res.body).verificationToken;
    await request(app.getHttpServer())
      .get('/auth/verify-email')
      .query({ token })
      .expect(204);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'supersecret1' })
      .expect(200);

    expect(asAuthResponse(loginRes.body).user.role).toBe('HOSPITAL_ADMIN');
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    const email = uniqueEmail('hospital-login');
    await registerAndVerify(email, 'supersecret1');

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'wrong-password' })
      .expect(401);

    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'supersecret1' })
      .expect(200);

    expect(asAuthResponse(res.body).user.role).toBe('HOSPITAL_ADMIN');
  });

  it('rotates the refresh token and rejects reuse of the old one', async () => {
    const email = uniqueEmail('operator-refresh');
    await createVerifiedUser(email, 'supersecret1', 'OPERATOR');

    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/login')
      .send({ email, password: 'supersecret1' })
      .expect(200);

    const firstRefresh = await agent.post('/auth/refresh').expect(200);
    expect(asAuthResponse(firstRefresh.body).accessToken).toBeDefined();

    const staleCookie = firstRefresh.headers['set-cookie'];
    expect(staleCookie).toBeDefined();

    const secondRefresh = await agent.post('/auth/refresh').expect(200);
    expect(asAuthResponse(secondRefresh.body).accessToken).toBeDefined();

    // Replaying the now-rotated-out cookie from the first refresh must fail.
    await request(app.getHttpServer())
      .post('/auth/refresh')
      .set('Cookie', staleCookie)
      .expect(401);
  });

  it('rejects /auth/refresh without a refresh cookie', async () => {
    await request(app.getHttpServer()).post('/auth/refresh').expect(401);
  });

  it('logs out and invalidates the refresh token', async () => {
    const email = uniqueEmail('logout');
    await createVerifiedUser(email, 'supersecret1', 'AGENCY_ADMIN');

    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/login')
      .send({ email, password: 'supersecret1' })
      .expect(200);

    await agent.post('/auth/logout').expect(204);
    await agent.post('/auth/refresh').expect(401);
  });

  it('blocks access to a protected route without a token', async () => {
    await request(app.getHttpServer()).get('/hospital/profile').expect(401);
  });

  it('enforces role restrictions on protected routes', async () => {
    const email = uniqueEmail('role-check');
    await createVerifiedUser(email, 'supersecret1', 'AGENCY_ADMIN');

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'supersecret1' })
      .expect(200);

    const accessToken = asAuthResponse(loginRes.body).accessToken;

    await request(app.getHttpServer())
      .get('/hospital/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);
  });

  it('runs the forgot/reset password flow end to end', async () => {
    const email = uniqueEmail('reset');
    await createVerifiedUser(email, 'old-password1', 'AGENCY_ADMIN');

    const mailSpy = jest
      .spyOn(mailerService, 'sendPasswordResetMail')
      .mockResolvedValue();
    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email })
      .expect(204);

    expect(mailSpy).toHaveBeenCalledWith(
      email,
      expect.stringContaining('/reset-password?token='),
    );
    const resetUrl = mailSpy.mock.calls[0][1];
    mailSpy.mockRestore();
    const rawToken = new URL(resetUrl).searchParams.get('token');
    expect(rawToken).toBeTruthy();

    await request(app.getHttpServer())
      .post('/auth/reset-password')
      .send({ token: 'not-a-real-token', newPassword: 'new-password1' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/auth/reset-password')
      .send({ token: rawToken, newPassword: 'new-password1' })
      .expect(204);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'old-password1' })
      .expect(401);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'new-password1' })
      .expect(200);
  });

  it('does not leak whether an email is registered on forgot-password', async () => {
    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email: uniqueEmail('unknown') })
      .expect(204);
  });
});
