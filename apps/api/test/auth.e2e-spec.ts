import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuthResponse } from '../src/auth/types/auth-response.type';

const asAuthResponse = (body: unknown) => body as AuthResponse;

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const uniqueEmail = (label: string) =>
    `${label}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;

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
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { contains: '@example.com' } },
    });
    await app.close();
  });

  it('registers a nurse and returns an access token + refresh cookie', async () => {
    const email = uniqueEmail('nurse-register');
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'NURSE' })
      .expect(201);

    const body = asAuthResponse(res.body);
    expect(body.accessToken).toBeDefined();
    expect(body.user).toMatchObject({ email, role: 'NURSE' });
    expect((body as { refreshToken?: string }).refreshToken).toBeUndefined();
    expect(res.headers['set-cookie']?.[0]).toMatch(/refreshToken=/);
  });

  it('rejects registration with a duplicate email', async () => {
    const email = uniqueEmail('dup');
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'NURSE' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'NURSE' })
      .expect(409);
  });

  it('rejects registration with an invalid role', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: uniqueEmail('bad-role'),
        password: 'supersecret1',
        role: 'ADMIN',
      })
      .expect(400);
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    const email = uniqueEmail('hospital-login');
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'HOSPITAL_ADMIN' })
      .expect(201);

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
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'OPERATOR' })
      .expect(201);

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
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'NURSE' })
      .expect(201);

    await agent.post('/auth/logout').expect(204);
    await agent.post('/auth/refresh').expect(401);
  });

  it('blocks access to a protected route without a token', async () => {
    await request(app.getHttpServer()).get('/nurse/profile').expect(401);
  });

  it('enforces role restrictions on protected routes', async () => {
    const email = uniqueEmail('role-check');
    const loginRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret1', role: 'NURSE' })
      .expect(201);

    const accessToken = asAuthResponse(loginRes.body).accessToken;

    await request(app.getHttpServer())
      .get('/hospital/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);
  });

  it('runs the forgot/reset password flow end to end', async () => {
    const email = uniqueEmail('reset');
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'old-password1', role: 'NURSE' })
      .expect(201);

    const logSpy = jest.spyOn(console, 'log').mockImplementation();
    await request(app.getHttpServer())
      .post('/auth/forgot-password')
      .send({ email })
      .expect(204);

    const logLine = logSpy.mock.calls
      .map((call) => String(call[0]))
      .find((line) => line.includes(email));
    logSpy.mockRestore();
    const rawToken = logLine?.split(': ').pop()?.trim();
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
