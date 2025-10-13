import { Pipe, PipeTransform } from '@angular/core';
import { TrialStatus, ParticipantStatus } from '../../core/models';

@Pipe({
  name: 'statusColor',
  standalone: true
})
export class StatusColorPipe implements PipeTransform {
  transform(status: TrialStatus | ParticipantStatus | string): string {
    const colorMap: Record<string, string> = {
      'active': 'primary',
      'completed': 'accent',
      'planning': 'warn',
      'suspended': 'warn',
      'enrolled': 'primary',
      'withdrawn': 'warn',
      'screening': 'accent'
    };
    
    return colorMap[status] || 'primary';
  }
}
