import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAgencyDto } from './dto/create-agency.dto';
import { UpdateAgencyStatusDto } from './dto/update-agency-status.dto';
import { AgencyOverviewResponse, AgencyResponse } from './types/agency.types';
import { Agency } from '../../generated/prisma/client';
import type { RequestUser } from '../auth/jwt.strategy';

const BCRYPT_ROUNDS = 12;

function toAgencyResponse(agency: Agency): AgencyResponse {
  return {
    id: agency.id,
    name: agency.name,
    country: agency.country,
    status: agency.status,
    plan: agency.plan,
    createdAt: agency.createdAt.toISOString(),
  };
}

// 07-meta-spec-saas-multitenancy.md Abschnitt 1/4: Operator legt Agenturen
// an und genehmigt sie, AGENCY_ADMIN sieht nur die eigene Agentur.
@Injectable()
export class AgencyService {
  constructor(private readonly prisma: PrismaService) {}

  // Operator-only (07-meta-spec-saas-multitenancy.md Abschnitt 1.3): kein
  // Self-Service-Signup im MVP. Legt Agency + ersten AGENCY_ADMIN-Account in
  // einer Transaktion an, Status startet als `trial`.
  async createAgency(dto: CreateAgencyDto): Promise<AgencyResponse> {
    const existingAdmin = await this.prisma.user.findUnique({
      where: { email: dto.adminEmail },
    });
    if (existingAdmin) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.adminPassword, BCRYPT_ROUNDS);

    const agency = await this.prisma.agency.create({
      data: {
        name: dto.name,
        country: dto.country,
        users: {
          create: {
            email: dto.adminEmail,
            passwordHash,
            role: 'AGENCY_ADMIN',
            emailVerified: true,
          },
        },
      },
    });

    return toAgencyResponse(agency);
  }

  // AGENCY_ADMIN sieht nur die eigene Agency (Datentrennung,
  // 07-meta-spec-saas-multitenancy.md Abschnitt 5) — Operator darf jede
  // Agency abrufen.
  async getAgencyById(
    id: string,
    user: RequestUser,
  ): Promise<AgencyOverviewResponse> {
    if (user.agencyId && user.agencyId !== id) {
      throw new ForbiddenException('Kein Zugriff auf diese Agentur.');
    }
    return this.getAgencyOverview(id);
  }

  private async getAgencyOverview(
    agencyId: string,
  ): Promise<AgencyOverviewResponse> {
    const agency = await this.prisma.agency.findUnique({
      where: { id: agencyId },
    });
    if (!agency) {
      throw new NotFoundException('Agentur nicht gefunden.');
    }

    const [activeNurseCount, openCaseCount, connectedHospitalCount] =
      await Promise.all([
        this.prisma.nurseProfile.count({ where: { agencyId } }),
        this.prisma.case.count({
          where: {
            agencyId,
            status: { notIn: ['placed', 'withdrawn', 'rejected'] },
          },
        }),
        this.prisma.hospitalProfile.count({ where: { agencyId } }),
      ]);

    return {
      ...toAgencyResponse(agency),
      activeNurseCount,
      openCaseCount,
      connectedHospitalCount,
    };
  }

  // Operator-only (07-meta-spec-saas-multitenancy.md Abschnitt 5): einzige
  // Rolle mit plattformweitem Überblick über alle Agenturen.
  async listAgencies(): Promise<AgencyResponse[]> {
    const agencies = await this.prisma.agency.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return agencies.map(toAgencyResponse);
  }

  async updateAgencyStatus(
    id: string,
    dto: UpdateAgencyStatusDto,
  ): Promise<AgencyResponse> {
    const agency = await this.prisma.agency.update({
      where: { id },
      data: { status: dto.status },
    });
    return toAgencyResponse(agency);
  }
}
