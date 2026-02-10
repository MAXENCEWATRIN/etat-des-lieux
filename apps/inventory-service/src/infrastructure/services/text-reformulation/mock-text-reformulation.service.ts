import { Injectable, Logger } from '@nestjs/common';
import {
  ITextReformulationService,
  ReformulationResult,
  ReformulationContext,
} from './text-reformulation.interface';

@Injectable()
export class MockTextReformulationService implements ITextReformulationService {
  private readonly logger = new Logger(MockTextReformulationService.name);

  async reformulate(rawText: string, _context?: ReformulationContext): Promise<ReformulationResult> {
    this.logger.debug(`Mock reformulation (passthrough) for text: "${rawText.substring(0, 50)}..."`);

    return {
      text: rawText.trim(),
      provider: 'mock',
    };
  }

  getProviderName(): string {
    return 'mock';
  }
}
