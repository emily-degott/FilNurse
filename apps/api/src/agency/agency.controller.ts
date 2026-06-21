import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AgencyService } from './agency.service';
import { CreateAgencyDto } from './dto/create-agency.dto';
import { UpdateAgencyStatusDto } from './dto/update-agency-status.dto';
import { AgencyOverviewResponse, AgencyResponse } from './types/agency.types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from '../auth/jwt.strategy';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AgencyController {
  constructor(private readonly agencyService: AgencyService) {}

  @Post('agency')
  @Roles('OPERATOR')
  createAgency(@Body() dto: CreateAgencyDto): Promise<AgencyResponse> {
    return this.agencyService.createAgency(dto);
  }

  @Get('agency/:id')
  @Roles('AGENCY_ADMIN', 'OPERATOR')
  getAgency(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<AgencyOverviewResponse> {
    return this.agencyService.getAgencyById(id, user);
  }

  @Get('operator/agencies')
  @Roles('OPERATOR')
  listAgencies(): Promise<AgencyResponse[]> {
    return this.agencyService.listAgencies();
  }

  @Patch('operator/agencies/:id/status')
  @Roles('OPERATOR')
  updateAgencyStatus(
    @Param('id') id: string,
    @Body() dto: UpdateAgencyStatusDto,
  ): Promise<AgencyResponse> {
    return this.agencyService.updateAgencyStatus(id, dto);
  }
}
